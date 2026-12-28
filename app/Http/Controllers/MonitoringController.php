<?php

namespace App\Http\Controllers;

use App\Models\Beneficiary;
use App\Models\BlockedScan;
use App\Services\EligibilityService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class MonitoringController extends Controller
{
    public function __construct(private EligibilityService $eligibility) {}

    /**
     * Look up a beneficiary by QR token and check eligibility.
     * Records one blocked-scan per person/staff/day on ineligible results.
     */
    public function lookup(Request $request, string $token)
    {
        $b = Beneficiary::where('qr_token', $token)->first();

        if (! $b) {
            return Inertia::render('Monitoring/Result', ['result' => null]);
        }

        $check = $this->eligibility->check($b);

        if (! $check['eligible']) {
            // firstOrCreate uses all keys as the WHERE — include the date so
            // page refreshes on the same day don't insert duplicate rows.
            BlockedScan::firstOrCreate([
                'beneficiary_id' => $b->id,
                'user_id'        => $request->user()->id,
                'reason'         => $check['reason'],
                'created_at'     => today()->toDateTimeString(),
            ]);
        }

        return Inertia::render('Monitoring/Result', [
            'result' => [
                'beneficiary' => $b->toProps(),
                'eligibility' => $check,
            ],
        ]);
    }

    /**
     * Show the log-assistance form for a beneficiary.
     */
    public function create(Beneficiary $beneficiary)
    {
        return Inertia::render('Monitoring/LogAssistance', [
            'beneficiary' => $beneficiary->toProps(),
        ]);
    }

    /**
     * Save an assistance release.
     * Re-checks eligibility server-side with a row lock to prevent double-logging.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'beneficiary_id' => 'required|exists:beneficiaries,id',
            'date'           => [
                'required', 'date',
                'before_or_equal:today',
                'after_or_equal:' . now()->startOfYear()->toDateString(),
            ],
            'type'   => 'required|in:Cash,Livelihood Kit,Training,In-Kind',
            'amount' => 'required|numeric|gt:0|max:99999999',
        ]);

        DB::transaction(function () use ($data, $request) {
            // Row lock prevents two simultaneous releases to the same beneficiary.
            $b = Beneficiary::lockForUpdate()->findOrFail($data['beneficiary_id']);

            $check = $this->eligibility->check($b);
            if (! $check['eligible']) {
                throw ValidationException::withMessages([
                    'amount' => 'Not eligible: ' . $check['reason'],
                ]);
            }

            $b->assistanceLogs()->create([
                'program_id'  => $b->program_id,
                'released_on' => $data['date'],
                'type'        => $data['type'],
                'amount'      => $data['amount'],
                'logged_by'   => $request->user()->id,
            ]);
        });

        return redirect()->route('scan')->with('success', 'Assistance logged successfully.');
    }
}

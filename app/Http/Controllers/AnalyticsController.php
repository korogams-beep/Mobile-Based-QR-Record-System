<?php

namespace App\Http\Controllers;

use App\Models\AssistanceLog;
use App\Models\Barangay;
use App\Models\BlockedScan;
use App\Models\Program;
use App\Services\AnalyticsService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AnalyticsController extends Controller
{
    public function index(Request $request, AnalyticsService $analytics)
    {
        $f = $request->validate([
            'range'    => 'nullable|in:month,3months,year,custom',
            'from'     => 'nullable|date',
            'to'       => 'nullable|date',
            'barangay' => 'nullable|string',
            'program'  => 'nullable|string',
        ]);

        $range = $f['range'] ?? 'year';

        if ($range !== 'custom') {
            $f['from'] = (match ($range) {
                'month'   => now()->startOfMonth(),
                '3months' => now()->subMonthsNoOverflow(2)->startOfMonth(),
                default   => now()->startOfYear(),
            })->toDateString();
            $f['to'] = today()->toDateString();
        }

        return Inertia::render('Admin/Analytics', [
            ...$analytics->metrics($f),
            'filters'          => $f,
            'barangays'        => Barangay::orderBy('id')->pluck('name'),
            'programs'         => Program::all(['id', 'name']),
            'blockedThisMonth' => BlockedScan::where('reason', 'repeat_claim')
                ->where('created_at', '>=', now()->startOfMonth())
                ->count(),
        ]);
    }

    public function assistanceLog()
    {
        $released = AssistanceLog::with('beneficiary', 'program', 'logger')
            ->get()
            ->map(fn ($l) => [
                'id'               => "log-{$l->id}",
                'beneficiary_name' => $l->beneficiary->full_name,
                'status'           => 'released',
                'details'          => "{$l->program->name} · {$l->type} · " . substr($l->released_on, 0, 10),
                'logged_by'        => $l->logger->name,
                'amount'           => (float) $l->amount,
                'at'               => $l->created_at->timestamp,
            ]);

        $blocked = BlockedScan::with('beneficiary.program', 'user')
            ->get()
            ->map(fn ($s) => [
                'id'               => "scan-{$s->id}",
                'beneficiary_name' => $s->beneficiary->full_name,
                'status'           => $s->reason === 'repeat_claim' ? 'repeat_claim' : 'unverified',
                'details'          => "{$s->beneficiary->program->name} · blocked at scan · {$s->created_at->toDateString()}",
                'logged_by'        => $s->user->name,
                'amount'           => null,
                'at'               => $s->created_at->timestamp,
            ]);

        return Inertia::render('Admin/AssistanceLog', [
            'assistanceLogEntries' => $released->concat($blocked)->sortByDesc('at')->values(),
        ]);
    }
}

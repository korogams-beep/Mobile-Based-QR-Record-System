<?php

namespace App\Http\Controllers;

use App\Models\Beneficiary;
use App\Models\Requirement;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ReviewController extends Controller
{
    /**
     * List beneficiaries that have at least one uploaded-but-pending document.
     */
    public function index()
    {
        $queue = Beneficiary::whereHas('requirements', fn ($q) =>
            $q->where('status', 'pending')->whereNotNull('file_path')
        )->oldest()->get();

        return Inertia::render('Admin/ReviewQueue', [
            'queue' => $queue->map->toProps(),
        ]);
    }

    public function show(Beneficiary $beneficiary)
    {
        return Inertia::render('Admin/ReviewShow', [
            'beneficiary' => $beneficiary->toProps(),
        ]);
    }

    /**
     * Verify, mark incomplete, or reject a single document.
     * Route: POST /admin/requirements/{requirement}/{decision}
     * decision: verify | incomplete | reject
     */
    public function decide(Request $request, Requirement $requirement, string $decision)
    {
        abort_unless($requirement->file_path, 422, 'No file uploaded yet.');

        $data = $request->validate([
            'remarks' => [
                $decision === 'verify' ? 'nullable' : 'required',
                'string',
                'max:500',
            ],
        ]);

        $status = match ($decision) {
            'verify'     => 'verified',
            'incomplete' => 'incomplete',
            'reject'     => 'rejected',
        };

        $requirement->update([
            'status'      => $status,
            'remarks'     => $data['remarks'] ?? null,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
        ]);

        $b = Beneficiary::findOrFail($requirement->beneficiary_id);
        $recordStatus = $b->requirements()->where('status', 'rejected')->exists()
            ? 'rejected'
            : 'pending';

        // If an approved record has a document un-verified, revoke the approval
        if ($b->status !== 'approved' || $status !== 'verified') {
            $b->update([
                'status'      => $recordStatus,
                'qr_token'    => null,
                'approved_by' => null,
                'approved_at' => null,
            ]);
        }

        return back()->with('success', 'Document status saved.');
    }

    /**
     * Approve a beneficiary and generate their unique QR token.
     * Only possible when every document is verified.
     */
    public function approve(Request $request, Beneficiary $beneficiary)
    {
        abort_if(
            $beneficiary->requirements()->where('status', '!=', 'verified')->exists(),
            422,
            'All documents must be verified before approving.'
        );

        // Never replace an already-issued QR token
        if ($beneficiary->status !== 'approved') {
            $beneficiary->update([
                'status'      => 'approved',
                'qr_token'    => Str::lower(Str::random(16)),
                'approved_by' => $request->user()->id,
                'approved_at' => now(),
            ]);
        }

        return back()->with('success', 'Beneficiary approved. QR code generated.');
    }
}

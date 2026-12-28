<?php

namespace App\Http\Controllers;

use App\Models\Beneficiary;
use App\Models\Requirement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class RequirementController extends Controller
{
    public function edit(Beneficiary $beneficiary)
    {
        return Inertia::render('Requirements/Upload', [
            'beneficiary' => $beneficiary->toProps(),
        ]);
    }

    public function store(Request $request, Beneficiary $beneficiary)
    {
        $request->validate([
            'files'   => 'required|array',
            'files.*' => 'file|mimes:jpg,jpeg,png,webp,pdf|max:5120',
        ]);

        DB::transaction(function () use ($request, $beneficiary) {
            foreach ($request->file('files') as $id => $file) {
                $doc = $beneficiary->requirements()->findOrFail($id);

                // Staff cannot replace a file once the beneficiary is approved
                abort_if(
                    $beneficiary->status === 'approved' && $request->user()->role !== 'admin',
                    403,
                    'Approved records can only be updated by an administrator.'
                );

                // Delete old file if one exists
                if ($doc->file_path) {
                    Storage::disk('local')->delete($doc->file_path);
                }

                $doc->update([
                    'file_path'   => $file->store("requirements/{$beneficiary->id}", 'local'),
                    'status'      => 'pending',
                    'remarks'     => null,
                    'reviewed_by' => null,
                    'reviewed_at' => null,
                ]);
            }

            // Re-submitting moves a rejected record back to pending
            $stillRejected = $beneficiary->requirements()->where('status', 'rejected')->exists();

            $beneficiary->update([
                'status'      => $stillRejected ? 'rejected' : 'pending',
                'qr_token'    => null,
                'approved_by' => null,
                'approved_at' => null,
            ]);
        });

        return back()->with('success', 'Documents uploaded. Awaiting review.');
    }

    public function file(Requirement $requirement)
    {
        abort_unless($requirement->file_path, 404);

        return Storage::disk('local')->response($requirement->file_path);
    }
}

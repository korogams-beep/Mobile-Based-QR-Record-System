<?php

namespace App\Http\Controllers;

use App\Models\Beneficiary;
use App\Models\Requirement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\File;
use Inertia\Inertia;

class RequirementController extends Controller
{
    // Human-readable labels for each requirement type
    private const TYPE_LABELS = [
        'valid_id'           => 'Valid ID',
        'barangay_clearance' => 'Barangay Clearance',
        'application_form'   => 'Application Form',
    ];

    public function edit(Beneficiary $beneficiary)
    {
        return Inertia::render('Requirements/Upload', [
            'beneficiary' => $beneficiary->toProps(),
        ]);
    }

    public function store(Request $request, Beneficiary $beneficiary)
    {
        // Build human-readable attribute names keyed by files.{requirement_id}
        // so validation errors say "Valid ID" not "files.27"
        $attributes = $beneficiary->requirements
            ->mapWithKeys(fn ($r) => [
                "files.{$r->id}" => self::TYPE_LABELS[$r->type] ?? $r->type,
            ])
            ->all();

        $allowedMimes = [
            'image/jpeg',
            'image/png',
            'image/webp',
            'application/pdf',
            // DOCX is a ZIP container — finfo detects it as application/zip or
            // application/x-zip-compressed depending on OS. The browser sends the
            // full OOXML MIME as the client MIME, but mimetypes checks finfo content.
            // All three are accepted; the frontend restricts to .docx by extension.
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/zip',
            'application/x-zip-compressed',
        ];

        $request->validate(
            [
                'files'   => 'required|array',
                'files.*' => [
                    'required',
                    File::types($allowedMimes)->max(5120),
                ],
            ],
            [
                'files.*.required' => 'Please select a file.',
                'files.*.max'      => 'The :attribute must be 5 MB or smaller.',
                'files.*.mimes'    => 'The :attribute must be a JPG, PNG, WEBP, PDF, or DOCX file.',
                'files.*.uploaded' => 'The :attribute failed to upload — please try again.',
            ],
            $attributes,
        );

        DB::transaction(function () use ($request, $beneficiary) {
            foreach ($request->file('files') as $id => $file) {
                $doc = $beneficiary->requirements()->findOrFail($id);

                abort_if(
                    $beneficiary->status === 'approved' && $request->user()->role !== 'admin',
                    403,
                    'Approved records can only be updated by an administrator.'
                );

                if ($doc->file_path) {
                    Storage::disk('public')->delete($doc->file_path);
                }

                $doc->update([
                    'file_path'   => $file->store("requirements/{$beneficiary->id}", 'public'),
                    'status'      => 'pending',
                    'remarks'     => null,
                    'reviewed_by' => null,
                    'reviewed_at' => null,
                ]);
            }

            $beneficiary->update([
                'status'      => 'pending',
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

        return Storage::disk('public')->response($requirement->file_path);
    }
}

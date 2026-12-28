<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Beneficiary extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'birthdate'   => 'date',
            'approved_at' => 'datetime',
        ];
    }

    // ── Relationships ─────────────────────────────────────────────────────

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function barangay()
    {
        return $this->belongsTo(Barangay::class);
    }

    public function requirements()
    {
        return $this->hasMany(Requirement::class);
    }

    public function assistanceLogs()
    {
        return $this->hasMany(AssistanceLog::class);
    }

    public function encoder()
    {
        return $this->belongsTo(User::class, 'encoded_by');
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    // ── Business logic ────────────────────────────────────────────────────

    /**
     * Count assistance releases for this beneficiary's program in a given year.
     * Scoped to the same program as the beneficiary record (staff cannot change it).
     */
    public function claimsIn(int $year): int
    {
        return $this->assistanceLogs()
            ->where('program_id', $this->program_id)
            ->whereYear('released_on', $year)
            ->count();
    }

    /**
     * Return the same shape as mock.js so React pages need no changes
     * when switching from mock data to real props.
     */
    public function toProps(): array
    {
        $this->loadMissing('program', 'barangay', 'requirements', 'assistanceLogs.program');

        return [
            'id'              => $this->id,
            'full_name'       => $this->full_name,
            'birthdate'       => $this->birthdate->format('Y-m-d'),
            'sex'             => $this->sex,
            'barangay'        => $this->barangay->name,
            'contact_number'  => $this->contact_number,
            'program'         => $this->program->name,
            'livelihood_type' => $this->livelihood_type,
            'status'          => $this->status,
            'qr_token'        => $this->qr_token,
            'claims_this_year' => $this->claimsIn(now()->year),
            'requirements'    => $this->requirements->map(fn ($r) => [
                'id'       => $r->id,
                'type'     => $r->type,
                'status'   => $r->status,
                'remarks'  => $r->remarks,
                'file_url' => $r->file_path ? \Illuminate\Support\Facades\Storage::disk('public')->url($r->file_path) : null,
                'is_pdf'   => str_ends_with((string) $r->file_path, '.pdf'),
                'is_docx'  => str_ends_with((string) $r->file_path, '.docx'),
            ])->values()->all(),
            'assistance_logs' => $this->assistanceLogs->map(fn ($l) => [
                'id'      => $l->id,
                'program' => $l->program->name,
                'date'    => \Carbon\Carbon::parse($l->released_on)->format('Y-m-d'),
                'type'    => $l->type,
                'amount'  => (float) $l->amount,
            ])->values()->all(),
        ];
    }
}

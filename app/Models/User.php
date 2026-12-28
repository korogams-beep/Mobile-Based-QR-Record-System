<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'role', 'status', 'must_change_password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected function casts(): array
    {
        return [
            'email_verified_at'    => 'datetime',
            'password'             => 'hashed',
            'must_change_password' => 'boolean',
        ];
    }

    public function encodedBeneficiaries()
    {
        return $this->hasMany(Beneficiary::class, 'encoded_by');
    }

    public function approvedBeneficiaries()
    {
        return $this->hasMany(Beneficiary::class, 'approved_by');
    }

    public function assistanceLogs()
    {
        return $this->hasMany(AssistanceLog::class, 'logged_by');
    }

    public function blockedScans()
    {
        return $this->hasMany(BlockedScan::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BlockedScan extends Model
{
    protected $guarded = [];

    public function beneficiary()
    {
        return $this->belongsTo(Beneficiary::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

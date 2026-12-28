<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Program extends Model
{
    protected $guarded = [];
    public $timestamps = false;

    public function beneficiaries()
    {
        return $this->hasMany(Beneficiary::class);
    }
}

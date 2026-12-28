<?php

namespace App\Services;

use App\Models\Beneficiary;

class EligibilityService
{
    public function check(Beneficiary $b, ?int $year = null): array
    {
        $b->loadMissing('program');

        $claims = $b->claimsIn($year ?? now()->year);
        $max    = $b->program->max_claims_per_year;

        $reason = match (true) {
            $b->status !== 'approved' => 'unverified_requirements',
            $claims >= $max           => 'repeat_claim',
            default                   => null,
        };

        return [
            'eligible'        => $reason === null,
            'reason'          => $reason,
            'claimsThisYear'  => $claims,
            'maxClaimsPerYear' => $max,
        ];
    }
}

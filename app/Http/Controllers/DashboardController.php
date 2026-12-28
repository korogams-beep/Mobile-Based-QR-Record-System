<?php

namespace App\Http\Controllers;

use App\Models\AssistanceLog;
use App\Models\Beneficiary;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $people = Beneficiary::with('barangay', 'program', 'requirements', 'assistanceLogs.program')
            ->latest()
            ->get();

        return Inertia::render('Dashboard', [
            'totals' => [
                'beneficiaries'    => $people->count(),
                'approved'         => $people->where('status', 'approved')->count(),
                'pending'          => $people->where('status', 'pending')->count(),
                'assistance_amount' => (float) AssistanceLog::sum('amount'),
            ],
            'recent' => $people->take(4)->map->toProps()->values(),
            'needsAttention' => $people
                ->flatMap(fn ($b) => $b->requirements
                    ->whereIn('status', ['incomplete', 'rejected'])
                    ->map(fn ($r) => [
                        'beneficiary' => ['id' => $b->id, 'full_name' => $b->full_name],
                        'doc'         => $r->only('id', 'type', 'status', 'remarks'),
                    ])
                )
                ->values(),
            'pendingReview' => $people
                ->filter(fn ($b) => $b->requirements
                    ->contains(fn ($r) => $r->status === 'pending' && $r->file_path)
                )
                ->count(),
        ]);
    }
}

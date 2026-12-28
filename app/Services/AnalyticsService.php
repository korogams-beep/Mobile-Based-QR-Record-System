<?php

namespace App\Services;

use App\Models\AssistanceLog;
use App\Models\Beneficiary;
use Carbon\Carbon;

class AnalyticsService
{
    public function metrics(array $filters = []): array
    {
        $people = Beneficiary::with('barangay', 'program', 'requirements')
            ->when($filters['barangay'] ?? null, fn ($q, $v) => $q->whereRelation('barangay', 'name', $v))
            ->when($filters['program']  ?? null, fn ($q, $v) => $q->whereRelation('program',  'name', $v))
            ->get();

        $logs = AssistanceLog::whereIn('beneficiary_id', $people->pluck('id'))
            ->when($filters['from'] ?? null, fn ($q, $v) => $q->whereDate('released_on', '>=', $v))
            ->when($filters['to']   ?? null, fn ($q, $v) => $q->whereDate('released_on', '<=', $v))
            ->orderBy('released_on')
            ->get();

        $count = fn ($items, $key, $label = 'name') => $items
            ->countBy($key)
            ->map(fn ($n, $k) => [$label => $k, 'count' => $n])
            ->values();

        return [
            'totals' => [
                'beneficiaries'    => $people->count(),
                'approved'         => $people->where('status', 'approved')->count(),
                'pending'          => $people->where('status', 'pending')->count(),
                'assistance_amount' => (float) $logs->sum('amount'),
            ],
            'per_barangay'       => $count($people, 'barangay.name'),
            'per_program'        => $count($people, 'program.name'),
            'requirement_status' => $count($people->flatMap->requirements, 'status', 'status'),
            'trend'              => $logs
                ->groupBy(fn ($l) => Carbon::parse($l->released_on)->format('M Y'))
                ->map(fn ($g, $month) => ['month' => $month, 'amount' => (float) $g->sum('amount')])
                ->values(),
        ];
    }
}

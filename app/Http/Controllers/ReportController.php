<?php

namespace App\Http\Controllers;

use App\Services\AnalyticsService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function export(Request $request, AnalyticsService $analytics)
    {
        $data = $request->validate([
            'type'   => 'required|in:barangay,program,requirements,trend',
            'format' => 'required|in:csv,pdf',
            'from'   => 'nullable|date',
            'to'     => 'nullable|date|after_or_equal:from',
        ]);

        $keyMap = [
            'barangay'     => 'per_barangay',
            'program'      => 'per_program',
            'requirements' => 'requirement_status',
            'trend'        => 'trend',
        ];

        $rows  = collect($analytics->metrics($data)[$keyMap[$data['type']]]);
        $title = match ($data['type']) {
            'barangay'     => 'Beneficiaries per Barangay',
            'program'      => 'Program Breakdown',
            'requirements' => 'Requirement Completion Status',
            'trend'        => 'Assistance Trends',
        };
        $name  = "{$data['type']}-" . now()->format('Y-m-d') . ".{$data['format']}";

        if ($data['format'] === 'pdf') {
            return Pdf::loadView('reports.table', ['rows' => $rows, 'title' => $title])
                ->download($name);
        }

        // CSV stream — no temp file needed
        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Generated', now()->toDateTimeString()]);
            if ($rows->isNotEmpty()) {
                fputcsv($out, array_keys((array) $rows->first()));
                foreach ($rows as $row) {
                    fputcsv($out, array_values((array) $row));
                }
            }
            fclose($out);
        }, $name, ['Content-Type' => 'text/csv']);
    }
}

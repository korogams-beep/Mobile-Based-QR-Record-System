<?php

use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BeneficiaryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\MonitoringController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\RequirementController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\StaffController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ── Guest-only ────────────────────────────────────────────────────────────────
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
});

Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth');

// ── Field Staff and Administrator ─────────────────────────────────────────────
Route::middleware('role:staff,admin')->group(function () {
    Route::get('/password', [AuthController::class, 'showChangePassword']);
    Route::post('/password', [AuthController::class, 'changePassword']);

    Route::get('/', DashboardController::class);

    // Beneficiaries — /create must be above /{beneficiary} to avoid "create" matching as an id
    Route::get('/beneficiaries',         [BeneficiaryController::class, 'index']);
    Route::get('/beneficiaries/create',  [BeneficiaryController::class, 'create']);
    Route::post('/beneficiaries',        [BeneficiaryController::class, 'store']);
    Route::get('/beneficiaries/{beneficiary}', [BeneficiaryController::class, 'show']);

    // Requirements
    Route::get('/beneficiaries/{beneficiary}/requirements',  [RequirementController::class, 'edit']);
    Route::post('/beneficiaries/{beneficiary}/requirements', [RequirementController::class, 'store']);
    Route::get('/requirements/{requirement}/file',           [RequirementController::class, 'file']);

    Route::get('/scan', fn () => Inertia::render('Monitoring/Scan'))->name('scan');
    Route::get('/lookup/{token}',                       [MonitoringController::class, 'lookup'])->name('lookup');
    Route::get('/beneficiaries/{beneficiary}/assistance/create', [MonitoringController::class, 'create'])->name('assistance.create');
    Route::post('/assistance',                          [MonitoringController::class, 'store'])->name('assistance.store');
});

// ── Administrator only ────────────────────────────────────────────────────────
Route::middleware('role:admin')->prefix('admin')->group(function () {
    Route::get('/reviews',                           [ReviewController::class, 'index']);
    Route::get('/reviews/{beneficiary}',             [ReviewController::class, 'show']);
    Route::post('/requirements/{requirement}/{decision}', [ReviewController::class, 'decide'])
        ->whereIn('decision', ['verify', 'incomplete', 'reject']);
    Route::post('/beneficiaries/{beneficiary}/approve', [ReviewController::class, 'approve']);

    Route::get('/analytics',    [AnalyticsController::class, 'index'])->name('analytics');
    Route::get('/reports',      fn () => Inertia::render('Admin/Reports'));
    Route::get('/reports/export', [ReportController::class, 'export'])->name('reports.export');
    Route::resource('staff', StaffController::class)->only('index', 'create', 'store', 'edit', 'update');
    Route::get('/assistance',   [AnalyticsController::class, 'assistanceLog'])->name('assistance.log');
});

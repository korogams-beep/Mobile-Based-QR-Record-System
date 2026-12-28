<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BeneficiaryController;
use App\Http\Controllers\RequirementController;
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

    Route::get('/', fn () => Inertia::render('Dashboard'));

    // Beneficiaries — /create must be above /{beneficiary} to avoid "create" matching as an id
    Route::get('/beneficiaries',         [BeneficiaryController::class, 'index']);
    Route::get('/beneficiaries/create',  [BeneficiaryController::class, 'create']);
    Route::post('/beneficiaries',        [BeneficiaryController::class, 'store']);
    Route::get('/beneficiaries/{beneficiary}', [BeneficiaryController::class, 'show']);

    // Requirements
    Route::get('/beneficiaries/{beneficiary}/requirements',  [RequirementController::class, 'edit']);
    Route::post('/beneficiaries/{beneficiary}/requirements', [RequirementController::class, 'store']);
    Route::get('/requirements/{requirement}/file',           [RequirementController::class, 'file']);

    Route::get('/beneficiaries/{id}/assistance/create', fn ($id) => Inertia::render('Monitoring/LogAssistance', ['id' => $id]))->whereNumber('id');

    Route::get('/scan', fn () => Inertia::render('Monitoring/Scan'));
    Route::get('/lookup/{token}', fn ($token) => Inertia::render('Monitoring/Result', ['token' => $token]));
});

// ── Administrator only ────────────────────────────────────────────────────────
Route::middleware('role:admin')->group(function () {
    Route::get('/admin/reviews',          fn () => Inertia::render('Admin/ReviewQueue'));
    Route::get('/admin/reviews/{id}',     fn ($id) => Inertia::render('Admin/ReviewShow', ['id' => $id]))->whereNumber('id');
    Route::get('/admin/analytics',        fn () => Inertia::render('Admin/Analytics'));
    Route::get('/admin/reports',          fn () => Inertia::render('Admin/Reports'));
    Route::get('/admin/staff',            fn () => Inertia::render('Admin/StaffIndex'));
    Route::get('/admin/staff/create',     fn () => Inertia::render('Admin/StaffForm'));
    Route::get('/admin/staff/{id}/edit',  fn ($id) => Inertia::render('Admin/StaffForm', ['id' => $id]))->whereNumber('id');
    Route::get('/admin/assistance',       fn () => Inertia::render('Admin/AssistanceLog'));
});

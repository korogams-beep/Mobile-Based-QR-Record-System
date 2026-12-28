<?php

use App\Http\Controllers\AuthController;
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

    Route::get('/beneficiaries', fn () => Inertia::render('Beneficiaries/Index'));
    Route::get('/beneficiaries/create', fn () => Inertia::render('Beneficiaries/Create'));
    Route::get('/beneficiaries/{id}', fn ($id) => Inertia::render('Beneficiaries/Show', ['id' => $id]))->whereNumber('id');
    Route::get('/beneficiaries/{id}/requirements', fn ($id) => Inertia::render('Requirements/Upload', ['id' => $id]))->whereNumber('id');
    Route::get('/beneficiaries/{id}/assistance/create', fn ($id) => Inertia::render('Monitoring/LogAssistance', ['id' => $id]))->whereNumber('id');

    Route::get('/scan', fn () => Inertia::render('Monitoring/Scan'));
    Route::get('/lookup/{token}', fn ($token) => Inertia::render('Monitoring/Result', ['token' => $token]));
});

// ── Administrator only ────────────────────────────────────────────────────────
Route::middleware('role:admin')->group(function () {
    Route::get('/admin/reviews', fn () => Inertia::render('Admin/ReviewQueue'));
    Route::get('/admin/reviews/{id}', fn ($id) => Inertia::render('Admin/ReviewShow', ['id' => $id]))->whereNumber('id');
    Route::get('/admin/analytics', fn () => Inertia::render('Admin/Analytics'));
    Route::get('/admin/reports', fn () => Inertia::render('Admin/Reports'));
    Route::get('/admin/staff', fn () => Inertia::render('Admin/StaffIndex'));
    Route::get('/admin/staff/create', fn () => Inertia::render('Admin/StaffForm'));
    Route::get('/admin/staff/{id}/edit', fn ($id) => Inertia::render('Admin/StaffForm', ['id' => $id]))->whereNumber('id');
    Route::get('/admin/assistance', fn () => Inertia::render('Admin/AssistanceLog'));
});

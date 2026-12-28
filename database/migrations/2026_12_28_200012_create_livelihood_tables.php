<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ── Extend the users table ────────────────────────────────────────
        Schema::table('users', function (Blueprint $t) {
            $t->string('role')->default('staff');              // admin | staff
            $t->string('status')->default('active');           // active | disabled
            $t->boolean('must_change_password')->default(false);
        });

        // ── Programs ──────────────────────────────────────────────────────
        Schema::create('programs', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            $t->unsignedTinyInteger('max_claims_per_year')->default(1);
            // No timestamps — reference data, never updated through the app
        });

        // ── Barangays ─────────────────────────────────────────────────────
        Schema::create('barangays', function (Blueprint $t) {
            $t->id();
            $t->string('name')->unique();
            // No timestamps — reference data
        });

        // ── Beneficiaries ─────────────────────────────────────────────────
        Schema::create('beneficiaries', function (Blueprint $t) {
            $t->id();
            $t->string('full_name', 120);
            $t->date('birthdate');
            $t->string('sex', 10);
            $t->foreignId('barangay_id')->constrained();
            $t->string('contact_number', 11);
            $t->foreignId('program_id')->constrained();
            $t->string('livelihood_type', 120);
            $t->string('status')->default('pending');          // pending | approved | rejected
            $t->string('qr_token')->nullable()->unique();
            $t->foreignId('encoded_by')->constrained('users');
            $t->foreignId('approved_by')->nullable()->constrained('users');
            $t->timestamp('approved_at')->nullable();
            $t->timestamps();
            $t->unique(['full_name', 'birthdate']);
        });

        // ── Requirements ──────────────────────────────────────────────────
        // SQLite supports foreign keys when DB_FOREIGN_KEYS=true (the default in config/database.php).
        Schema::create('requirements', function (Blueprint $t) {
            $t->id();
            $t->foreignId('beneficiary_id')->constrained()->cascadeOnDelete();
            $t->string('type');                                // valid_id | barangay_clearance | application_form
            $t->string('file_path')->nullable();               // null = not uploaded yet
            $t->string('status')->default('pending');          // pending | incomplete | verified | rejected
            $t->string('remarks', 500)->nullable();
            $t->foreignId('reviewed_by')->nullable()->constrained('users');
            $t->timestamp('reviewed_at')->nullable();
            $t->timestamps();
            $t->unique(['beneficiary_id', 'type']);
        });

        // ── Assistance logs ────────────────────────────────────────────────
        Schema::create('assistance_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('beneficiary_id')->constrained();
            $t->foreignId('program_id')->constrained();
            $t->date('released_on');
            $t->string('type');                                // Cash | Livelihood Kit | Training | In-Kind
            $t->decimal('amount', 10, 2);
            $t->foreignId('logged_by')->constrained('users');
            $t->timestamps();
        });

        // ── Blocked scans ──────────────────────────────────────────────────
        Schema::create('blocked_scans', function (Blueprint $t) {
            $t->id();
            $t->foreignId('beneficiary_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained();
            $t->string('reason');                              // repeat_claim | unverified_requirements
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('blocked_scans');
        Schema::dropIfExists('assistance_logs');
        Schema::dropIfExists('requirements');
        Schema::dropIfExists('beneficiaries');
        Schema::dropIfExists('barangays');
        Schema::dropIfExists('programs');

        Schema::table('users', function (Blueprint $t) {
            $t->dropColumn(['role', 'status', 'must_change_password']);
        });
    }
};

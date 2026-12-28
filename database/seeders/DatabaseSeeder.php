<?php

namespace Database\Seeders;

use App\Models\AssistanceLog;
use App\Models\Barangay;
use App\Models\Beneficiary;
use App\Models\Program;
use App\Models\Requirement;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Programs ──────────────────────────────────────────────────────
        foreach ([
            'DOLE TUPAD'     => 1,
            'DSWD SLP'       => 2,
            'Kabuhayan Grant' => 1,
        ] as $name => $max) {
            Program::firstOrCreate(['name' => $name], ['max_claims_per_year' => $max]);
        }

        // ── Barangays ─────────────────────────────────────────────────────
        foreach ([
            'Barangay 1 - Poblacion', 'Barangay 2 - Uno', 'Barangay 3 - Dos',
            'Bagong Silang', 'Dela Paz', 'San Isidro', 'Pulo', 'Sala',
        ] as $name) {
            Barangay::firstOrCreate(['name' => $name]);
        }

        // ── Users ─────────────────────────────────────────────────────────
        $admin = User::firstOrCreate(['email' => 'admin@example.com'], [
            'name'     => 'Administrator',
            'role'     => 'admin',
            'status'   => 'active',
            'password' => 'demo1234',
        ]);

        $staff = User::firstOrCreate(['email' => 'staff@example.com'], [
            'name'     => 'Field Staff',
            'role'     => 'staff',
            'status'   => 'active',
            'password' => 'demo1234',
        ]);

        // ── Sample beneficiaries (mirrors mock.js so the UI looks familiar) ──
        $tupad  = Program::where('name', 'DOLE TUPAD')->first();
        $slp    = Program::where('name', 'DSWD SLP')->first();
        $kabuh  = Program::where('name', 'Kabuhayan Grant')->first();

        $bagong  = Barangay::where('name', 'Bagong Silang')->first();
        $delapaz = Barangay::where('name', 'Dela Paz')->first();
        $sanisid = Barangay::where('name', 'San Isidro')->first();
        $pulo    = Barangay::where('name', 'Pulo')->first();
        $sala    = Barangay::where('name', 'Sala')->first();
        $brgy1   = Barangay::where('name', 'Barangay 1 - Poblacion')->first();
        $brgy2   = Barangay::where('name', 'Barangay 2 - Uno')->first();
        $brgy3   = Barangay::where('name', 'Barangay 3 - Dos')->first();

        // Helper: create a beneficiary + its three requirement rows
        $make = function (array $attrs, string $status, ?string $token = null) use ($staff, $admin) {
            $b = Beneficiary::firstOrCreate(
                ['full_name' => $attrs['full_name'], 'birthdate' => $attrs['birthdate']],
                array_merge($attrs, [
                    'status'     => $status,
                    'qr_token'   => $token,
                    'encoded_by' => $staff->id,
                    'approved_by' => $token ? $admin->id : null,
                    'approved_at' => $token ? now() : null,
                ])
            );

            foreach (['valid_id', 'barangay_clearance', 'application_form'] as $type) {
                Requirement::firstOrCreate(
                    ['beneficiary_id' => $b->id, 'type' => $type],
                    ['status' => $token ? 'verified' : 'pending']
                );
            }

            return $b;
        };

        // 1. Approved — DOLE TUPAD (1 claim, eligible)
        $maria = $make([
            'full_name' => 'Maria Santos', 'birthdate' => '1988-04-12',
            'sex' => 'Female', 'barangay_id' => $bagong->id,
            'contact_number' => '09171234567', 'program_id' => $tupad->id,
            'livelihood_type' => 'Sari-sari Store',
        ], 'approved', 'tok-maria-santos-aabbcc');

        AssistanceLog::firstOrCreate(
            ['beneficiary_id' => $maria->id, 'released_on' => '2024-03-10'],
            ['program_id' => $tupad->id, 'type' => 'Cash', 'amount' => 5000, 'logged_by' => $staff->id]
        );

        // 2. Pending — DSWD SLP (documents incomplete)
        $juan = $make([
            'full_name' => 'Juan dela Cruz', 'birthdate' => '1975-09-22',
            'sex' => 'Male', 'barangay_id' => $delapaz->id,
            'contact_number' => '09209876543', 'program_id' => $slp->id,
            'livelihood_type' => 'Fishing',
        ], 'pending');

        // Mark barangay clearance incomplete
        Requirement::where('beneficiary_id', $juan->id)
            ->where('type', 'barangay_clearance')
            ->update(['status' => 'incomplete', 'remarks' => 'Photo is blurry, please resubmit.']);

        // 3. Approved — Kabuhayan Grant (1 claim, eligible)
        $lorna = $make([
            'full_name' => 'Lorna Reyes', 'birthdate' => '1992-01-05',
            'sex' => 'Female', 'barangay_id' => $sanisid->id,
            'contact_number' => '09351112233', 'program_id' => $kabuh->id,
            'livelihood_type' => 'Handicrafts',
        ], 'approved', 'tok-lorna-reyes-ddeeff');

        AssistanceLog::firstOrCreate(
            ['beneficiary_id' => $lorna->id, 'released_on' => '2024-01-15'],
            ['program_id' => $kabuh->id, 'type' => 'Livelihood Kit', 'amount' => 8000, 'logged_by' => $staff->id]
        );

        // 4. Rejected — DOLE TUPAD (expired ID)
        $roberto = $make([
            'full_name' => 'Roberto Mendoza', 'birthdate' => '1980-07-30',
            'sex' => 'Male', 'barangay_id' => $pulo->id,
            'contact_number' => '09664445566', 'program_id' => $tupad->id,
            'livelihood_type' => 'Carpentry',
        ], 'rejected');

        Requirement::where('beneficiary_id', $roberto->id)
            ->where('type', 'valid_id')
            ->update(['status' => 'rejected', 'remarks' => 'Expired ID. Please submit a valid one.',
                      'reviewed_by' => $admin->id, 'reviewed_at' => now()]);
        Requirement::where('beneficiary_id', $roberto->id)
            ->whereIn('type', ['barangay_clearance', 'application_form'])
            ->update(['status' => 'verified', 'reviewed_by' => $admin->id, 'reviewed_at' => now()]);

        // 5. Approved — DSWD SLP, repeat-claim test case (2 of 2 claims used this year)
        $carla = $make([
            'full_name' => 'Carla Bautista', 'birthdate' => '1995-11-18',
            'sex' => 'Female', 'barangay_id' => $sala->id,
            'contact_number' => '09177778899', 'program_id' => $slp->id,
            'livelihood_type' => 'Food Vending',
        ], 'approved', 'tok-carla-bautista-gghhii');

        $thisYear = now()->year;
        AssistanceLog::firstOrCreate(
            ['beneficiary_id' => $carla->id, 'released_on' => "{$thisYear}-02-20"],
            ['program_id' => $slp->id, 'type' => 'Cash', 'amount' => 6000, 'logged_by' => $staff->id]
        );
        AssistanceLog::firstOrCreate(
            ['beneficiary_id' => $carla->id, 'released_on' => "{$thisYear}-06-10"],
            ['program_id' => $slp->id, 'type' => 'Cash', 'amount' => 6000, 'logged_by' => $staff->id]
        );

        // 6. Pending — DOLE TUPAD (some docs still pending)
        $make([
            'full_name' => 'Arnaldo Torres', 'birthdate' => '1983-03-14',
            'sex' => 'Male', 'barangay_id' => $brgy1->id,
            'contact_number' => '09290001122', 'program_id' => $tupad->id,
            'livelihood_type' => 'Welding',
        ], 'pending');

        // 7. Approved — Kabuhayan Grant (no assistance yet, eligible)
        $make([
            'full_name' => 'Nelia Villanueva', 'birthdate' => '1970-12-01',
            'sex' => 'Female', 'barangay_id' => $brgy2->id,
            'contact_number' => '09123334455', 'program_id' => $kabuh->id,
            'livelihood_type' => 'Tailoring',
        ], 'approved', 'tok-nelia-villanueva-jjkkll');

        // 8. Pending — DSWD SLP (mixed doc statuses)
        $efren = $make([
            'full_name' => 'Efren Castillo', 'birthdate' => '1965-05-25',
            'sex' => 'Male', 'barangay_id' => $brgy3->id,
            'contact_number' => '09456677889', 'program_id' => $slp->id,
            'livelihood_type' => 'Pig Raising',
        ], 'pending');

        Requirement::where('beneficiary_id', $efren->id)
            ->where('type', 'valid_id')
            ->update(['status' => 'incomplete', 'remarks' => 'ID is cut off at the edges.']);
        Requirement::where('beneficiary_id', $efren->id)
            ->where('type', 'application_form')
            ->update(['status' => 'rejected', 'remarks' => 'Wrong form used. Please use the 2024 version.',
                      'reviewed_by' => $admin->id, 'reviewed_at' => now()]);
    }
}

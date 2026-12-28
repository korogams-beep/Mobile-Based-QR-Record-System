<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Beneficiary;
use App\Models\Program;
use App\Models\Requirement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FlowTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    // ── Helpers ───────────────────────────────────────────────────────────────

    private function user(string $role): User
    {
        return User::where('email', "{$role}@example.com")->firstOrFail();
    }

    private function approvedBeneficiary(string $token = 'testtoken'): Beneficiary
    {
        $b = Beneficiary::create([
            'full_name'       => 'Test Person',
            'birthdate'       => '1990-01-01',
            'sex'             => 'Female',
            'barangay_id'     => Barangay::value('id'),
            'contact_number'  => '09170000000',
            'program_id'      => Program::where('name', 'DOLE TUPAD')->value('id'),
            'livelihood_type' => 'Vending',
            'status'          => 'approved',
            'qr_token'        => $token,
            'encoded_by'      => $this->user('staff')->id,
        ]);

        foreach (['valid_id', 'barangay_clearance', 'application_form'] as $type) {
            Requirement::create([
                'beneficiary_id' => $b->id,
                'type'           => $type,
                'status'         => 'verified',
            ]);
        }

        return $b;
    }

    // ── Auth ──────────────────────────────────────────────────────────────────

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get('/')->assertRedirect('/login');
    }

    public function test_active_user_can_log_in(): void
    {
        $this->post('/login', [
            'email'    => 'staff@example.com',
            'password' => 'demo1234',
        ])->assertRedirect('/');
    }

    public function test_wrong_password_is_rejected(): void
    {
        $this->post('/login', [
            'email'    => 'staff@example.com',
            'password' => 'wrongpassword',
        ])->assertSessionHasErrors('email');
    }

    public function test_disabled_account_cannot_log_in(): void
    {
        $this->user('staff')->update(['status' => 'disabled']);

        $this->post('/login', [
            'email'    => 'staff@example.com',
            'password' => 'demo1234',
        ])->assertSessionHasErrors();
    }

    // ── Role access ───────────────────────────────────────────────────────────

    public function test_staff_cannot_reach_admin_analytics(): void
    {
        $this->actingAs($this->user('staff'))
            ->get('/admin/analytics')
            ->assertRedirect('/');
    }

    public function test_staff_cannot_reach_admin_reviews(): void
    {
        $this->actingAs($this->user('staff'))
            ->get('/admin/reviews')
            ->assertRedirect('/');
    }

    public function test_admin_can_reach_analytics(): void
    {
        $this->actingAs($this->user('admin'))
            ->get('/admin/analytics')
            ->assertOk();
    }

    // ── QR scan lookup ────────────────────────────────────────────────────────

    public function test_valid_qr_token_returns_eligible_result(): void
    {
        $b = $this->approvedBeneficiary('tok-flow-test');

        $this->actingAs($this->user('staff'))
            ->get('/lookup/tok-flow-test')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Monitoring/Result')
                ->where('result.eligibility.eligible', true)
                ->where('result.beneficiary.id', $b->id)
            );
    }

    public function test_unknown_qr_token_returns_null_result(): void
    {
        $this->actingAs($this->user('staff'))
            ->get('/lookup/no-such-token')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Monitoring/Result')
                ->where('result', null)
            );
    }

    // ── Eligibility ───────────────────────────────────────────────────────────

    public function test_repeat_claim_is_ineligible(): void
    {
        // Carla Bautista is seeded with 2 of 2 DSWD SLP claims used this year
        $carla = Beneficiary::where('full_name', 'Carla Bautista')->firstOrFail();

        $this->actingAs($this->user('staff'))
            ->get("/lookup/{$carla->qr_token}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('result.eligibility.eligible', false)
                ->where('result.eligibility.reason', 'repeat_claim')
            );
    }

    public function test_unverified_beneficiary_is_ineligible(): void
    {
        $juan = Beneficiary::where('full_name', 'Juan dela Cruz')->firstOrFail();
        $juan->update(['qr_token' => 'tok-juan-test']);

        $this->actingAs($this->user('staff'))
            ->get('/lookup/tok-juan-test')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('result.eligibility.eligible', false)
                ->where('result.eligibility.reason', 'unverified_requirements')
            );
    }

    // ── Assistance logging ────────────────────────────────────────────────────

    public function test_first_claim_is_accepted(): void
    {
        $b = $this->approvedBeneficiary();

        $this->actingAs($this->user('staff'))
            ->post('/assistance', [
                'beneficiary_id' => $b->id,
                'date'           => now()->toDateString(),
                'type'           => 'Cash',
                'amount'         => 5000,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/scan');

        $this->assertDatabaseHas('assistance_logs', ['beneficiary_id' => $b->id]);
    }

    public function test_second_claim_beyond_limit_is_blocked(): void
    {
        $b = $this->approvedBeneficiary();

        $payload = [
            'beneficiary_id' => $b->id,
            'date'           => now()->toDateString(),
            'type'           => 'Cash',
            'amount'         => 5000,
        ];

        $this->actingAs($this->user('staff'));
        $this->post('/assistance', $payload)->assertSessionHasNoErrors();
        $this->post('/assistance', $payload)->assertSessionHasErrors('amount');

        // Exactly one log for this beneficiary — not affected by seeded records
        $this->assertSame(1, \App\Models\AssistanceLog::where('beneficiary_id', $b->id)->count());
    }

    public function test_future_date_is_rejected(): void
    {
        $b = $this->approvedBeneficiary();

        $this->actingAs($this->user('staff'))
            ->post('/assistance', [
                'beneficiary_id' => $b->id,
                'date'           => now()->addDay()->toDateString(),
                'type'           => 'Cash',
                'amount'         => 5000,
            ])
            ->assertSessionHasErrors('date');
    }

    public function test_zero_amount_is_rejected(): void
    {
        $b = $this->approvedBeneficiary();

        $this->actingAs($this->user('staff'))
            ->post('/assistance', [
                'beneficiary_id' => $b->id,
                'date'           => now()->toDateString(),
                'type'           => 'Cash',
                'amount'         => 0,
            ])
            ->assertSessionHasErrors('amount');
    }

    // ── Password change ───────────────────────────────────────────────────────

    public function test_must_change_password_redirects_to_password_page(): void
    {
        $this->user('staff')->update(['must_change_password' => true]);

        $this->actingAs($this->user('staff'))
            ->get('/')
            ->assertRedirect('/password');
    }

    public function test_password_change_clears_flag(): void
    {
        $staff = $this->user('staff');
        $staff->update(['must_change_password' => true]);

        $this->actingAs($staff)
            ->post('/password', [
                'password'              => 'newpassword1',
                'password_confirmation' => 'newpassword1',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/');

        $this->assertFalse($staff->fresh()->must_change_password);
    }

    // ── Beneficiary registration ──────────────────────────────────────────────

    public function test_duplicate_name_and_birthdate_is_rejected(): void
    {
        $this->actingAs($this->user('staff'))
            ->post('/beneficiaries', [
                'full_name'       => 'Maria Santos',
                'birthdate'       => '1988-04-12',
                'sex'             => 'Female',
                'barangay'        => 'Bagong Silang',
                'contact_number'  => '09171111111',
                'program'         => 'DOLE TUPAD',
                'livelihood_type' => 'Sari-sari Store',
            ])
            ->assertSessionHasErrors('full_name');
    }

    public function test_new_beneficiary_gets_three_requirement_rows(): void
    {
        $this->actingAs($this->user('staff'))
            ->post('/beneficiaries', [
                'full_name'       => 'New Person',
                'birthdate'       => '2000-06-15',
                'sex'             => 'Male',
                'barangay'        => 'Sala',
                'contact_number'  => '09181234567',
                'program'         => 'DOLE TUPAD',
                'livelihood_type' => 'Farming',
            ])
            ->assertSessionHasNoErrors();

        $b = Beneficiary::where('full_name', 'New Person')->firstOrFail();
        $this->assertCount(3, $b->requirements);
    }
}

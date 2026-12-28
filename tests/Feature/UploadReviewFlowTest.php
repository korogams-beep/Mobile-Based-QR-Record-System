<?php

namespace Tests\Feature;

use App\Models\Barangay;
use App\Models\Beneficiary;
use App\Models\Program;
use App\Models\Requirement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class UploadReviewFlowTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    // ── Helpers ───────────────────────────────────────────────────────────────

    private function staff(): User  { return User::where('email', 'staff@example.com')->firstOrFail(); }
    private function admin(): User  { return User::where('email', 'admin@example.com')->firstOrFail(); }

    private function pendingBeneficiary(): Beneficiary
    {
        $b = Beneficiary::create([
            'full_name'       => 'Upload Test Person',
            'birthdate'       => '1991-03-10',
            'sex'             => 'Female',
            'barangay_id'     => Barangay::value('id'),
            'contact_number'  => '09170001111',
            'program_id'      => Program::where('name', 'DOLE TUPAD')->value('id'),
            'livelihood_type' => 'Trading',
            'status'          => 'pending',
            'encoded_by'      => $this->staff()->id,
        ]);

        foreach (['valid_id', 'barangay_clearance', 'application_form'] as $type) {
            Requirement::create(['beneficiary_id' => $b->id, 'type' => $type]);
        }

        return $b;
    }

    // ── 1. Upload valid files ─────────────────────────────────────────────────

    public function test_upload_valid_jpeg_stores_file_and_sets_file_path(): void
    {
        Storage::fake('public');

        $b    = $this->pendingBeneficiary();
        $req  = $b->requirements()->where('type', 'valid_id')->first();
        $file = UploadedFile::fake()->image('id.jpg', 200, 200);

        $this->actingAs($this->staff())
            ->post("/beneficiaries/{$b->id}/requirements", [
                'files' => [$req->id => $file],
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect();

        $req->refresh();
        $this->assertNotNull($req->file_path);
        $this->assertEquals('pending', $req->status);
        Storage::disk('public')->assertExists($req->file_path);
    }

    public function test_upload_valid_png_works(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'barangay_clearance')->first();

        $this->actingAs($this->staff())
            ->post("/beneficiaries/{$b->id}/requirements", [
                'files' => [$req->id => UploadedFile::fake()->image('clearance.png')],
            ])
            ->assertSessionHasNoErrors();

        Storage::disk('public')->assertExists($req->fresh()->file_path);
    }

    public function test_upload_valid_pdf_works(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'application_form')->first();

        $this->actingAs($this->staff())
            ->post("/beneficiaries/{$b->id}/requirements", [
                'files' => [$req->id => UploadedFile::fake()->create('form.pdf', 100, 'application/pdf')],
            ])
            ->assertSessionHasNoErrors();

        $path = $req->fresh()->file_path;
        $this->assertNotNull($path);
        $this->assertStringEndsWith('.pdf', $path);
        Storage::disk('public')->assertExists($path);
    }

    public function test_upload_valid_docx_works(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        // DOCX is a ZIP container — write real ZIP/PK magic bytes so finfo
        // detects it as application/zip or the OOXML MIME, both of which
        // the browser sends as the DOCX MIME. The mimetypes rule checks
        // the declared MIME from the client, so we pass the real DOCX MIME.
        $docxMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

        // Build a minimal valid DOCX (ZIP) with the PK header so finfo accepts it
        $tmp  = tempnam(sys_get_temp_dir(), 'docx') . '.docx';
        $zip  = new \ZipArchive();
        $zip->open($tmp, \ZipArchive::CREATE);
        $zip->addFromString('[Content_Types].xml', '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"></Types>');
        $zip->close();

        $file = new \Illuminate\Http\UploadedFile($tmp, 'id.docx', $docxMime, null, true);

        $this->actingAs($this->staff())
            ->post("/beneficiaries/{$b->id}/requirements", [
                'files' => [$req->id => $file],
            ])
            ->assertSessionHasNoErrors();

        @unlink($tmp);
        Storage::disk('public')->assertExists($req->fresh()->file_path);
    }

    // ── 2. Reject disallowed types ────────────────────────────────────────────

    public function test_gif_is_rejected(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        // Write real GIF89a header bytes so finfo detects image/gif
        $tmp = tempnam(sys_get_temp_dir(), 'gif') . '.gif';
        file_put_contents($tmp, "GIF89a" . str_repeat("\x00", 20));
        $file = new \Illuminate\Http\UploadedFile($tmp, 'animated.gif', 'image/gif', null, true);

        $this->actingAs($this->staff())
            ->post("/beneficiaries/{$b->id}/requirements", [
                'files' => [$req->id => $file],
            ])
            ->assertSessionHasErrors();

        @unlink($tmp);
        $this->assertNull($req->fresh()->file_path);
    }

    public function test_svg_is_rejected(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        $tmp = tempnam(sys_get_temp_dir(), 'svg') . '.svg';
        file_put_contents($tmp, '<svg xmlns="http://www.w3.org/2000/svg"><rect/></svg>');
        $file = new \Illuminate\Http\UploadedFile($tmp, 'icon.svg', 'image/svg+xml', null, true);

        $this->actingAs($this->staff())
            ->post("/beneficiaries/{$b->id}/requirements", [
                'files' => [$req->id => $file],
            ])
            ->assertSessionHasErrors();

        @unlink($tmp);
    }

    public function test_oversized_file_is_rejected(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        $this->actingAs($this->staff())
            ->post("/beneficiaries/{$b->id}/requirements", [
                'files' => [$req->id => UploadedFile::fake()->create('big.pdf', 6000, 'application/pdf')],
            ])
            ->assertSessionHasErrors();
    }

    // ── 3. Review Queue ───────────────────────────────────────────────────────

    public function test_beneficiary_appears_in_review_queue_after_upload(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        $this->actingAs($this->staff())
            ->post("/beneficiaries/{$b->id}/requirements", [
                'files' => [$req->id => UploadedFile::fake()->image('id.jpg')],
            ]);

        $this->actingAs($this->admin())
            ->get('/admin/reviews')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/ReviewQueue')
                ->has('queue')
            );

        // Beneficiary must be in the queue
        $response = $this->actingAs($this->admin())->get('/admin/reviews');
        $queue = $response->inertiaProps('queue');
        $ids = collect($queue)->pluck('id')->all();
        $this->assertContains($b->id, $ids);
    }

    // ── 4. Admin verify / incomplete / reject ─────────────────────────────────

    public function test_admin_can_verify_a_document(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        // Upload first
        $this->actingAs($this->staff())->post("/beneficiaries/{$b->id}/requirements", [
            'files' => [$req->id => UploadedFile::fake()->image('id.jpg')],
        ]);

        $this->actingAs($this->admin())
            ->post("/admin/requirements/{$req->id}/verify", ['remarks' => ''])
            ->assertSessionHasNoErrors();

        $this->assertEquals('verified', $req->fresh()->status);
    }

    public function test_admin_can_mark_incomplete_with_remarks(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        $this->actingAs($this->staff())->post("/beneficiaries/{$b->id}/requirements", [
            'files' => [$req->id => UploadedFile::fake()->image('id.jpg')],
        ]);

        $this->actingAs($this->admin())
            ->post("/admin/requirements/{$req->id}/incomplete", ['remarks' => 'Photo is blurry.'])
            ->assertSessionHasNoErrors();

        $req->refresh();
        $this->assertEquals('incomplete', $req->status);
        $this->assertEquals('Photo is blurry.', $req->remarks);
    }

    public function test_admin_can_reject_a_document(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        $this->actingAs($this->staff())->post("/beneficiaries/{$b->id}/requirements", [
            'files' => [$req->id => UploadedFile::fake()->image('id.jpg')],
        ]);

        $this->actingAs($this->admin())
            ->post("/admin/requirements/{$req->id}/reject", ['remarks' => 'Expired ID.'])
            ->assertSessionHasNoErrors();

        $this->assertEquals('rejected', $req->fresh()->status);
    }

    public function test_incomplete_decision_requires_remarks(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        $this->actingAs($this->staff())->post("/beneficiaries/{$b->id}/requirements", [
            'files' => [$req->id => UploadedFile::fake()->image('id.jpg')],
        ]);

        $this->actingAs($this->admin())
            ->post("/admin/requirements/{$req->id}/incomplete", ['remarks' => ''])
            ->assertSessionHasErrors('remarks');
    }

    public function test_cannot_decide_without_uploaded_file(): void
    {
        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();
        // No file uploaded — file_path is null

        $this->actingAs($this->admin())
            ->post("/admin/requirements/{$req->id}/verify", ['remarks' => ''])
            ->assertStatus(422);
    }

    // ── 5. Approve → QR token → scan → assistance log ────────────────────────

    public function test_full_approval_flow_generates_qr_and_scans_eligible(): void
    {
        Storage::fake('public');

        $b = $this->pendingBeneficiary();

        // Upload and verify all three documents
        foreach ($b->requirements as $req) {
            $this->actingAs($this->staff())->post("/beneficiaries/{$b->id}/requirements", [
                'files' => [$req->id => UploadedFile::fake()->image('doc.jpg')],
            ]);
            $this->actingAs($this->admin())
                ->post("/admin/requirements/{$req->id}/verify", ['remarks' => '']);
        }

        // All docs verified — approve
        $this->actingAs($this->admin())
            ->post("/admin/beneficiaries/{$b->id}/approve")
            ->assertSessionHasNoErrors();

        $b->refresh();
        $this->assertEquals('approved', $b->status);
        $this->assertNotNull($b->qr_token);

        // Scan the QR — should be eligible
        $this->actingAs($this->staff())
            ->get("/lookup/{$b->qr_token}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('result.eligibility.eligible', true)
            );

        // Log assistance
        $this->actingAs($this->staff())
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

    public function test_cannot_approve_with_unverified_documents(): void
    {
        Storage::fake('public');

        $b   = $this->pendingBeneficiary();
        $req = $b->requirements()->where('type', 'valid_id')->first();

        // Upload only one doc, verify it
        $this->actingAs($this->staff())->post("/beneficiaries/{$b->id}/requirements", [
            'files' => [$req->id => UploadedFile::fake()->image('id.jpg')],
        ]);
        $this->actingAs($this->admin())
            ->post("/admin/requirements/{$req->id}/verify", ['remarks' => '']);

        // Other two docs still pending with no file — approval must be blocked
        $this->actingAs($this->admin())
            ->post("/admin/beneficiaries/{$b->id}/approve")
            ->assertStatus(422);

        $this->assertNull($b->fresh()->qr_token);
    }
}

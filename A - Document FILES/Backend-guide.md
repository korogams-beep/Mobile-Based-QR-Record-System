# Backend Guide: Livelihood QR (Phase 2 and 3)

Based on PRD.md, SPEC.md, ROLE_ACCESS_GUIDE.md and the current frontend code.
Stack: Laravel 13, **PHP 8.4.1+**, Inertia 3, React 19, SQLite (default — switch to MySQL only if a rubric or host requires it).

Read with **Fix-guide.md**, which covers the problems found in the current code.

> The code here has not been run against your project. Test each step before moving on.

---

## 0. Where you are now

| Area | Current state |
|---|---|
| Pages | UI built, data from `resources/js/data/mock.js` |
| Login | Fake: `/demo-login` puts `demo_role` in the session |
| Forms | `setTimeout` plus a toast. Nothing is saved |
| Database | Only Laravel's default tables. `.env.example` uses SQLite |
| Not in PRD/SPEC but in the UI | Staff Accounts, Assistance Log (with blocked scans) |

Do the Fix-guide.md items marked **Before backend** first.

---

## 1. Setup

Check `php -v` first. It must show 8.4.1 or newer (see Fix-guide.md, Fix 1).

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
```

The SQLite database file lives at `database/database.sqlite` and is already created by Laravel's default setup. No server install needed.

Edit `.env` to confirm:

```env
APP_NAME="Livelihood QR"
DB_CONNECTION=sqlite
```

> **MySQL note (historical):** earlier drafts of this guide used MySQL. For this single-office pilot, SQLite is simpler and requires nothing extra. If your rubric or deployment host explicitly requires MySQL, uncomment the MySQL block in `.env`, create a database named `livelihood_qr`, and the migrations will work without changes.

In `config/app.php` (already set):

```php
'timezone' => 'Asia/Manila',
```

Uploads: PHP often limits files to 2 MB. In `php.ini`, then restart the server:

```ini
upload_max_filesize = 6M
post_max_size = 20M
```

---

## 2. Database

```bash
php artisan make:migration create_livelihood_tables
```

```php
public function up(): void
{
    Schema::table('users', function (Blueprint $t) {
        $t->string('role')->default('staff');      // admin | staff
        $t->string('status')->default('active');   // active | disabled
        $t->boolean('must_change_password')->default(false);
    });

    Schema::create('programs', function (Blueprint $t) {
        $t->id();
        $t->string('name')->unique();
        $t->unsignedTinyInteger('max_claims_per_year')->default(1);
    });

    Schema::create('barangays', function (Blueprint $t) {
        $t->id();
        $t->string('name')->unique();
    });

    Schema::create('beneficiaries', function (Blueprint $t) {
        $t->id();
        $t->string('full_name', 120);
        $t->date('birthdate');
        $t->string('sex', 10);
        $t->foreignId('barangay_id')->constrained();
        $t->string('contact_number', 11);
        $t->foreignId('program_id')->constrained();
        $t->string('livelihood_type', 120);
        $t->string('status')->default('pending');  // pending | approved | rejected
        $t->string('qr_token')->nullable()->unique();
        $t->foreignId('encoded_by')->constrained('users');
        $t->foreignId('approved_by')->nullable()->constrained('users');
        $t->timestamp('approved_at')->nullable();
        $t->timestamps();
        $t->unique(['full_name', 'birthdate']);
    });

    Schema::create('requirements', function (Blueprint $t) {
        $t->id();
        $t->foreignId('beneficiary_id')->constrained()->cascadeOnDelete();
        $t->string('type');                         // valid_id | barangay_clearance | application_form
        $t->string('file_path')->nullable();        // null = not uploaded yet
        $t->string('status')->default('pending');   // pending | incomplete | verified | rejected
        $t->string('remarks', 500)->nullable();
        $t->foreignId('reviewed_by')->nullable()->constrained('users');
        $t->timestamp('reviewed_at')->nullable();
        $t->timestamps();
        $t->unique(['beneficiary_id', 'type']);
    });

    Schema::create('assistance_logs', function (Blueprint $t) {
        $t->id();
        $t->foreignId('beneficiary_id')->constrained();
        $t->foreignId('program_id')->constrained();
        $t->date('released_on');
        $t->string('type');
        $t->decimal('amount', 10, 2);
        $t->foreignId('logged_by')->constrained('users');
        $t->timestamps();
    });

    // Needed by the Assistance Log page (blocked scans)
    Schema::create('blocked_scans', function (Blueprint $t) {
        $t->id();
        $t->foreignId('beneficiary_id')->constrained()->cascadeOnDelete();
        $t->foreignId('user_id')->constrained();
        $t->string('reason');                       // repeat_claim | unverified_requirements
        $t->timestamps();
    });
}
```

Each new beneficiary gets all three requirement rows right away, because the upload screen draws one tile per row.

### Models

```bash
php artisan make:model Program
php artisan make:model Barangay
php artisan make:model Beneficiary
php artisan make:model Requirement
php artisan make:model AssistanceLog
php artisan make:model BlockedScan
```

Add `protected $guarded = [];` to each new model (controllers only pass validated data), and `public $timestamps = false;` to `Program` and `Barangay`.

In `User.php`, extend the attribute to `#[Fillable(['name', 'email', 'password', 'role', 'status', 'must_change_password'])]` and add `'must_change_password' => 'boolean'` to `casts()`.

`app/Models/Beneficiary.php`. `toProps()` returns the same shape as `mock.js`, so the React components need few changes.

```php
class Beneficiary extends Model
{
    protected $guarded = [];
    protected $casts = ['birthdate' => 'date', 'approved_at' => 'datetime'];

    public function program() { return $this->belongsTo(Program::class); }
    public function barangay() { return $this->belongsTo(Barangay::class); }
    public function requirements() { return $this->hasMany(Requirement::class); }
    public function assistanceLogs() { return $this->hasMany(AssistanceLog::class); }

    public function claimsIn(int $year): int
    {
        return $this->assistanceLogs()
            ->where('program_id', $this->program_id)
            ->whereYear('released_on', $year)
            ->count();
    }

    public function toProps(): array
    {
        $this->loadMissing('program', 'barangay', 'requirements', 'assistanceLogs.program');

        return [
            'id' => $this->id,
            'full_name' => $this->full_name,
            'birthdate' => $this->birthdate->format('Y-m-d'),
            'sex' => $this->sex,
            'barangay' => $this->barangay->name,
            'contact_number' => $this->contact_number,
            'program' => $this->program->name,
            'livelihood_type' => $this->livelihood_type,
            'status' => $this->status,
            'qr_token' => $this->qr_token,
            'claims_this_year' => $this->claimsIn(now()->year),
            'requirements' => $this->requirements->map(fn ($r) => [
                'id' => $r->id,
                'type' => $r->type,
                'status' => $r->status,
                'remarks' => $r->remarks,
                'file_url' => $r->file_path ? "/requirements/{$r->id}/file" : null,
                'is_pdf' => str_ends_with((string) $r->file_path, '.pdf'),
            ])->values(),
            'assistance_logs' => $this->assistanceLogs->map(fn ($l) => [
                'id' => $l->id,
                'program' => $l->program->name,
                'date' => \Carbon\Carbon::parse($l->released_on)->format('Y-m-d'),
                'type' => $l->type,
                'amount' => (float) $l->amount,
            ])->values(),
        ];
    }
}
```

### Seeder

`database/seeders/DatabaseSeeder.php` (dummy data only):

```php
public function run(): void
{
    foreach (['DOLE TUPAD' => 1, 'DSWD SLP' => 2, 'Kabuhayan Grant' => 1] as $name => $max) {
        Program::firstOrCreate(['name' => $name], ['max_claims_per_year' => $max]);
    }

    foreach (['Barangay 1 - Poblacion', 'Barangay 2 - Uno', 'Barangay 3 - Dos',
              'Bagong Silang', 'Dela Paz', 'San Isidro', 'Pulo', 'Sala'] as $name) {
        Barangay::firstOrCreate(['name' => $name]);
    }

    foreach (['admin' => 'Administrator', 'staff' => 'Field Staff'] as $role => $name) {
        User::firstOrCreate(['email' => "$role@example.com"], [
            'name' => $name, 'role' => $role, 'password' => 'demo1234', // hashed by the model cast
        ]);
    }
}
```

```bash
php artisan migrate:fresh --seed
```

Also add a few beneficiaries matching the mock data, including one who has used all claims (your repeat-claim test case).

---

## 3. Real login and roles

```bash
php artisan make:controller AuthController
```

```php
public function login(Request $request)
{
    $data = $request->validate(['email' => 'required|email', 'password' => 'required']);

    if (! Auth::attempt($data + ['status' => 'active'])) {
        return back()->withErrors(['email' => 'Incorrect email or password.']);
    }

    $request->session()->regenerate();

    return redirect()->intended('/'); // returns to a scanned /lookup link after login
}

public function logout(Request $request)
{
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();

    return redirect('/login');
}
```

`EnsureRole::handle`:

```php
$user = $request->user();

if (! $user) {
    return redirect()->guest('/login');
}

if ($user->status !== 'active') {
    Auth::logout();
    return redirect('/login');
}

if (! in_array($user->role, $roles)) {
    return redirect('/')->with('error', 'You do not have access to that page.');
}

if ($user->must_change_password && ! $request->is('password')) {
    return redirect('/password');
}

return $next($request);
```

In `HandleInertiaRequests::share`, replace the session role with:

```php
'auth' => [
    'user' => $request->user()?->only('id', 'name', 'role'),
],
```

`Login.jsx`: remove `demoAccounts`, the demo buttons and `authenticate()`. Use:

```js
const { data, setData, post, processing, errors } = useForm({ email: '', password: '' })
const submit = (e) => { e.preventDefault(); post('/login') }
```

The staff form says new staff must change their password, so add one small page, `Auth/ChangePassword.jsx`, with `password` and `password_confirmation`. Its POST validates `required|min:8|confirmed`, saves it, and sets `must_change_password` to `false`.

Add this to `AuthController`:

```php
public function changePassword(Request $request)
{
    $data = $request->validate(['password' => 'required|string|min:8|confirmed']);

    $request->user()->update([
        'password' => $data['password'],   // hashed by the model cast
        'must_change_password' => false,
    ]);

    return redirect('/')->with('success', 'Password changed.');
}
```

`resources/js/Pages/Auth/ChangePassword.jsx`:

```jsx
import { useForm } from '@inertiajs/react'
import Input from '../../Components/ui/Input'
import Button from '../../Components/ui/Button'

export default function ChangePassword() {
  const { data, setData, post, processing, errors } = useForm({
    password: '', password_confirmation: '',
  })

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); post('/password') }}
      className="max-w-sm mx-auto p-6 flex flex-col gap-4"
    >
      <h1 className="text-lg font-bold">Choose a new password</h1>
      <Input label="New password" type="password" value={data.password}
        onChange={(e) => setData('password', e.target.value)} error={errors.password} />
      <Input label="Confirm password" type="password" value={data.password_confirmation}
        onChange={(e) => setData('password_confirmation', e.target.value)} />
      <Button type="submit" disabled={processing}>Save</Button>
    </form>
  )
}
```

---

## 4. Routes

Replace `routes/web.php`. Keep `/beneficiaries/create` above `/beneficiaries/{id}`.

```php
Route::middleware('guest')->group(function () {
    Route::get('/login', fn () => Inertia::render('Auth/Login'))->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');
});

Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth');

Route::middleware('role:staff,admin')->group(function () {
    Route::get('/password', fn () => Inertia::render('Auth/ChangePassword'));
    Route::post('/password', [AuthController::class, 'changePassword']);

    Route::get('/', DashboardController::class);

    Route::get('/beneficiaries', [BeneficiaryController::class, 'index']);
    Route::get('/beneficiaries/create', [BeneficiaryController::class, 'create']);
    Route::post('/beneficiaries', [BeneficiaryController::class, 'store']);
    Route::get('/beneficiaries/{beneficiary}', [BeneficiaryController::class, 'show']);

    Route::get('/beneficiaries/{beneficiary}/requirements', [RequirementController::class, 'edit']);
    Route::post('/beneficiaries/{beneficiary}/requirements', [RequirementController::class, 'store']);
    Route::get('/requirements/{requirement}/file', [RequirementController::class, 'file']);

    Route::get('/scan', fn () => Inertia::render('Monitoring/Scan'));
    Route::get('/lookup/{token}', [MonitoringController::class, 'lookup'])->middleware('throttle:30,1');
    Route::get('/beneficiaries/{beneficiary}/assistance/create', [MonitoringController::class, 'create']);
    Route::post('/assistance', [MonitoringController::class, 'store']);
});

Route::middleware('role:admin')->prefix('admin')->group(function () {
    Route::get('/reviews', [ReviewController::class, 'index']);
    Route::get('/reviews/{beneficiary}', [ReviewController::class, 'show']);
    Route::post('/requirements/{requirement}/{decision}', [ReviewController::class, 'decide'])
        ->whereIn('decision', ['verify', 'incomplete', 'reject']);
    Route::post('/beneficiaries/{beneficiary}/approve', [ReviewController::class, 'approve']);

    Route::get('/analytics', [AnalyticsController::class, 'index']);
    Route::get('/assistance', [AnalyticsController::class, 'assistanceLog']);
    Route::get('/reports', fn () => Inertia::render('Admin/Reports'));
    Route::get('/reports/export', [ReportController::class, 'export']);

    Route::resource('staff', StaffController::class)->only('index', 'create', 'store', 'edit', 'update');
});
```

Create the controllers (the dashboard one handles a single route):

```bash
php artisan make:controller DashboardController --invokable
```

Use `php artisan make:controller Name` for the rest. At the top of `routes/web.php`:

```php
use App\Http\Controllers\{AnalyticsController, AuthController, BeneficiaryController,
    DashboardController, MonitoringController, ReportController, RequirementController,
    ReviewController, StaffController};
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
```

In each controller, import the classes it uses (models, services, and facades such as `Auth`, `DB`, `Storage`, `Rule`, `Arr`, `Str`, `ValidationException`, `Pdf`). Your editor can add these.

---

## 5. Registration and uploads

`BeneficiaryController`:

```php
public function index()
{
    return Inertia::render('Beneficiaries/Index', [
        'beneficiaries' => Beneficiary::latest()->get()->map->toProps(),
        'barangays' => Barangay::orderBy('id')->pluck('name'),
    ]);
}

public function create()
{
    return Inertia::render('Beneficiaries/Create', [
        'barangays' => Barangay::orderBy('id')->pluck('name'),
        'programs' => Program::all(['id', 'name']),
    ]);
}

public function store(Request $request)
{
    $request->merge(['full_name' => Str::squish((string) $request->full_name)]);

    $data = $request->validate([
        'full_name' => ['required', 'min:2', 'max:120',
            Rule::unique('beneficiaries')->where(fn ($q) => $q->whereDate('birthdate', $request->birthdate))],
        'birthdate' => 'required|date|before:today',
        'sex' => 'required|in:Male,Female',
        'barangay' => 'required|exists:barangays,name',
        'contact_number' => ['required', 'regex:/^09\d{9}$/'],
        'program' => 'required|exists:programs,name',
        'livelihood_type' => 'required|max:120',
    ], ['full_name.unique' => 'This person is already registered.']);

    $beneficiary = DB::transaction(function () use ($data, $request) {
        $b = Beneficiary::create([
            ...Arr::except($data, ['barangay', 'program']),
            'barangay_id' => Barangay::where('name', $data['barangay'])->value('id'),
            'program_id' => Program::where('name', $data['program'])->value('id'),
            'encoded_by' => $request->user()->id,
        ]);

        foreach (['valid_id', 'barangay_clearance', 'application_form'] as $type) {
            $b->requirements()->create(['type' => $type]);
        }

        return $b;
    });

    return redirect("/beneficiaries/{$beneficiary->id}/requirements")
        ->with('success', 'Beneficiary registered. Status: Pending.');
}

public function show(Beneficiary $beneficiary)
{
    return Inertia::render('Beneficiaries/Show', ['beneficiary' => $beneficiary->toProps()]);
}
```

`RequirementController`:

```php
public function edit(Beneficiary $beneficiary)
{
    return Inertia::render('Requirements/Upload', ['beneficiary' => $beneficiary->toProps()]);
}

public function store(Request $request, Beneficiary $beneficiary)
{
    $request->validate([
        'files' => 'required|array',
        'files.*' => 'file|mimes:jpg,jpeg,png,webp,pdf|max:5120',
    ]);

    DB::transaction(function () use ($request, $beneficiary) {
        foreach ($request->file('files') as $id => $file) {
            $doc = $beneficiary->requirements()->findOrFail($id);

            // A verified file on an approved record stays locked for staff
            abort_if($beneficiary->status === 'approved' && $request->user()->role !== 'admin', 403);

            $doc->update([
                'file_path' => $file->store("requirements/{$beneficiary->id}", 'local'),
                'status' => 'pending',
                'remarks' => null,
                'reviewed_by' => null,
                'reviewed_at' => null,
            ]);
        }

        // Re-submitting moves a rejected (or admin-replaced) record back to pending
        $beneficiary->update([
            'status' => $beneficiary->requirements()->where('status', 'rejected')->exists()
                ? 'rejected' : 'pending',
            'qr_token' => null,
            'approved_by' => null, 'approved_at' => null,
        ]);
    });

    return back()->with('success', 'Documents uploaded. Awaiting review.');
}

public function file(Requirement $requirement)
{
    abort_unless($requirement->file_path, 404);

    return Storage::disk('local')->response($requirement->file_path);
}
```

`Upload.jsx` currently keeps only previews, so also keep the `File` objects:

```js
const [files, setFiles] = useState({})
// in handleFileChange, after validation:
setFiles((prev) => ({ ...prev, [docId]: file }))
// also delete files[docId] in both error branches
// in handleSubmit:
router.post(`/beneficiaries/${beneficiary.id}/requirements`, { files }, { forceFormData: true })
```

In `DocumentTile.jsx`, show a link instead of `<img>` when `doc.is_pdf`.

---

## 6. Review and approval

`ReviewController`:

```php
public function index()
{
    $queue = Beneficiary::whereHas('requirements', fn ($q) =>
        $q->where('status', 'pending')->whereNotNull('file_path'))->oldest()->get();

    return Inertia::render('Admin/ReviewQueue', ['queue' => $queue->map->toProps()]);
}

public function show(Beneficiary $beneficiary)
{
    return Inertia::render('Admin/ReviewShow', ['beneficiary' => $beneficiary->toProps()]);
}

public function decide(Request $request, Requirement $requirement, string $decision)
{
    abort_unless($requirement->file_path, 422, 'No file uploaded yet.');

    $data = $request->validate([
        'remarks' => [$decision === 'verify' ? 'nullable' : 'required', 'string', 'max:500'],
    ]);

    $status = ['verify' => 'verified', 'incomplete' => 'incomplete', 'reject' => 'rejected'][$decision];

    $requirement->update([
        'status' => $status,
        'remarks' => $data['remarks'] ?? null,
        'reviewed_by' => $request->user()->id,
        'reviewed_at' => now(),
    ]);

    $b = Beneficiary::findOrFail($requirement->beneficiary_id);
    $recordStatus = $b->requirements()->where('status', 'rejected')->exists() ? 'rejected' : 'pending';

    // Approved records lose approval if any document stops being verified
    if ($b->status !== 'approved' || $status !== 'verified') {
        $b->update(['status' => $recordStatus, 'qr_token' => null,
                    'approved_by' => null, 'approved_at' => null]);
    }

    return back()->with('success', 'Document status saved.');
}

public function approve(Request $request, Beneficiary $beneficiary)
{
    abort_if($beneficiary->requirements()->where('status', '!=', 'verified')->exists(),
        422, 'All documents must be verified.');

    if ($beneficiary->status !== 'approved') { // never replace an issued QR
        $beneficiary->update([
            'status' => 'approved',
            'qr_token' => Str::lower(Str::random(16)),
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
        ]);
    }

    return back()->with('success', 'Beneficiary approved. QR code generated.');
}
```

Frontend:

- In both review screens, replace the local `docStatuses` state with `doc.status` from props.
- Buttons post to `` `/admin/requirements/${doc.id}/verify` `` (or `incomplete`, `reject`) with `{ remarks }` and `{ preserveScroll: true }`.
- Show the real file (link to `doc.file_url`) instead of the "Document preview" placeholder, and show `errors.remarks`.

---

## 7. Scan, eligibility, logging

Create `app/Services/EligibilityService.php`:

```php
namespace App\Services;

use App\Models\Beneficiary;

class EligibilityService
{
    public function check(Beneficiary $b, ?int $year = null): array
    {
        $claims = $b->claimsIn($year ?? now()->year);
        $max = $b->program->max_claims_per_year;

        $reason = match (true) {
            $b->status !== 'approved' => 'unverified_requirements',
            $claims >= $max => 'repeat_claim',
            default => null,
        };

        return [
            'eligible' => $reason === null,
            'reason' => $reason,
            'claimsThisYear' => $claims,
            'maxClaimsPerYear' => $max,
        ];
    }
}
```

`MonitoringController`:

```php
public function lookup(Request $request, string $token, EligibilityService $eligibility)
{
    $b = Beneficiary::where('qr_token', $token)->first();

    if (! $b) {
        return Inertia::render('Monitoring/Result', ['result' => null]);
    }

    $check = $eligibility->check($b);

    if (! $check['eligible']) {
        // once per person, per staff, per day, so page refreshes do not inflate the count
        BlockedScan::whereDate('created_at', today())->firstOrCreate([
            'beneficiary_id' => $b->id,
            'user_id' => $request->user()->id,
            'reason' => $check['reason'],
        ]);
    }

    return Inertia::render('Monitoring/Result', [
        'result' => ['beneficiary' => $b->toProps(), 'eligibility' => $check],
    ]);
}

public function create(Beneficiary $beneficiary)
{
    return Inertia::render('Monitoring/LogAssistance', ['beneficiary' => $beneficiary->toProps()]);
}

public function store(Request $request, EligibilityService $eligibility)
{
    $data = $request->validate([
        'beneficiary_id' => 'required|exists:beneficiaries,id',
        'date' => ['required', 'date', 'before_or_equal:today',
                   'after_or_equal:'.now()->startOfYear()->toDateString()],
        'type' => 'required|in:Cash,Livelihood Kit,Training,In-Kind',
        'amount' => 'required|numeric|gt:0|max:99999999',
    ]);

    DB::transaction(function () use ($data, $request, $eligibility) {
        // Row lock: two phones cannot release to the same person at once
        $b = Beneficiary::lockForUpdate()->findOrFail($data['beneficiary_id']);

        $check = $eligibility->check($b);
        if (! $check['eligible']) {
            throw ValidationException::withMessages(['amount' => 'Not eligible: '.$check['reason']]);
        }

        $b->assistanceLogs()->create([
            'program_id' => $b->program_id,   // taken from the record, never from the form
            'released_on' => $data['date'],
            'type' => $data['type'],
            'amount' => $data['amount'],
            'logged_by' => $request->user()->id,
        ]);
    });

    return redirect('/scan')->with('success', 'Saved.');
}
```

Frontend:

- `Result.jsx`: take `{ result }` as a prop and delete `getScanResult`.
- `LogAssistance.jsx`: show the program as read-only text, and submit with `useForm` including `beneficiary_id`.

---

## 8. Staff accounts

`StaffController`:

```php
public function index()
{
    return Inertia::render('Admin/StaffIndex', [
        'staffAccounts' => User::orderBy('name')->get(['id', 'name', 'email', 'role', 'status']),
    ]);
}

public function create() { return Inertia::render('Admin/StaffForm'); }

public function edit(User $staff)
{
    return Inertia::render('Admin/StaffForm', ['staff' => $staff->only('id', 'name', 'email', 'role', 'status')]);
}

public function store(Request $request)
{
    $data = $request->validate([
        'name' => 'required|max:120',
        'email' => 'required|email|unique:users',
        'role' => 'required|in:staff,admin',
        'password' => 'required|min:8',
    ]);

    User::create($data + ['must_change_password' => true]);

    return redirect('/admin/staff')->with('success', 'Account created.');
}

public function update(Request $request, User $staff)
{
    $data = $request->validate([
        'name' => 'required|max:120',
        'email' => ['required', 'email', Rule::unique('users')->ignore($staff)],
        'role' => 'required|in:staff,admin',
        'status' => 'required|in:active,disabled',
        'password' => 'nullable|min:8',
    ]);

    if ($staff->is($request->user()) && ($data['role'] !== 'admin' || $data['status'] !== 'active')) {
        return back()->withErrors(['role' => 'You cannot disable or demote your own account.']);
    }

    if (empty($data['password'])) {
        unset($data['password']);
    } else {
        $data['must_change_password'] = ! $staff->is($request->user());
    }

    $staff->update($data);

    return redirect('/admin/staff')->with('success', 'Account updated.');
}
```

In `StaffForm.jsx`, take `staff = null` as the prop, then `post('/admin/staff')` or `put(`/admin/staff/${staff.id}`)`.

---

## 9. Dashboard, analytics, assistance log

Put the shared numbers in `app/Services/AnalyticsService.php`. Grouping in PHP keeps it working on both SQLite and MySQL, which is fine at this scale.

```php
public function metrics(array $filters = []): array
{
    $people = Beneficiary::with('barangay', 'program', 'requirements')
        ->when($filters['barangay'] ?? null, fn ($q, $v) => $q->whereRelation('barangay', 'name', $v))
        ->when($filters['program'] ?? null, fn ($q, $v) => $q->whereRelation('program', 'name', $v))
        ->get();

    $logs = AssistanceLog::whereIn('beneficiary_id', $people->pluck('id'))
        ->when($filters['from'] ?? null, fn ($q, $v) => $q->whereDate('released_on', '>=', $v))
        ->when($filters['to'] ?? null, fn ($q, $v) => $q->whereDate('released_on', '<=', $v))
        ->orderBy('released_on')->get();

    $count = fn ($items, $key, $label = 'name') => $items->countBy($key)
        ->map(fn ($n, $k) => [$label => $k, 'count' => $n])->values();

    return [
        'totals' => [
            'beneficiaries' => $people->count(),
            'approved' => $people->where('status', 'approved')->count(),
            'pending' => $people->where('status', 'pending')->count(),
            'assistance_amount' => (float) $logs->sum('amount'),
        ],
        'per_barangay' => $count($people, 'barangay.name'),
        'per_program' => $count($people, 'program.name'),
        'requirement_status' => $count($people->flatMap->requirements, 'status', 'status'),
        'trend' => $logs->groupBy(fn ($l) => \Carbon\Carbon::parse($l->released_on)->format('M Y'))
            ->map(fn ($g, $month) => ['month' => $month, 'amount' => (float) $g->sum('amount')])->values(),
    ];
}
```

`DashboardController`:

```php
public function __invoke()
{
    $people = Beneficiary::with('barangay', 'program', 'requirements', 'assistanceLogs.program')
        ->latest()->get();

    return Inertia::render('Dashboard', [
        'totals' => [
            'beneficiaries' => $people->count(),
            'approved' => $people->where('status', 'approved')->count(),
            'pending' => $people->where('status', 'pending')->count(),
            'assistance_amount' => (float) AssistanceLog::sum('amount'),
        ],
        'recent' => $people->take(4)->map->toProps()->values(),
        'needsAttention' => $people->flatMap(fn ($b) => $b->requirements
            ->whereIn('status', ['incomplete', 'rejected'])
            ->map(fn ($r) => [
                'beneficiary' => ['id' => $b->id, 'full_name' => $b->full_name],
                'doc' => $r->only('id', 'type', 'status', 'remarks'),
            ]))->values(),
        'pendingReview' => $people->filter(fn ($b) => $b->requirements
            ->contains(fn ($r) => $r->status === 'pending' && $r->file_path))->count(),
    ]);
}
```

`AnalyticsController`:

```php
public function index(Request $request, AnalyticsService $analytics)
{
    $f = $request->validate([
        'range' => 'nullable|in:month,3months,year,custom',
        'from' => 'nullable|date',
        'to' => 'nullable|date',
        'barangay' => 'nullable|string',
        'program' => 'nullable|string',
    ]);

    $range = $f['range'] ?? 'year';
    if ($range !== 'custom') {
        $f['from'] = match ($range) {
            'month' => now()->startOfMonth(),
            '3months' => now()->subMonthsNoOverflow(2)->startOfMonth(),
            default => now()->startOfYear(),
        }->toDateString();
        $f['to'] = today()->toDateString();
    }

    return Inertia::render('Admin/Analytics', [
        ...$analytics->metrics($f),
        'filters' => $f,
        'barangays' => Barangay::orderBy('id')->pluck('name'),
        'programs' => Program::all(['id', 'name']),
        'blockedThisMonth' => BlockedScan::where('reason', 'repeat_claim')
            ->where('created_at', '>=', now()->startOfMonth())->count(),
    ]);
}

public function assistanceLog()
{
    $released = AssistanceLog::with('beneficiary', 'program', 'logger')->get()->map(fn ($l) => [
        'id' => "log-{$l->id}",
        'beneficiary_name' => $l->beneficiary->full_name,
        'status' => 'released',
        'details' => "{$l->program->name} · {$l->type} · ".substr($l->released_on, 0, 10),
        'logged_by' => $l->logger->name,
        'amount' => (float) $l->amount,
        'at' => $l->created_at->timestamp,
    ]);

    $blocked = BlockedScan::with('beneficiary.program', 'user')->get()->map(fn ($s) => [
        'id' => "scan-{$s->id}",
        'beneficiary_name' => $s->beneficiary->full_name,
        'status' => $s->reason === 'repeat_claim' ? 'repeat_claim' : 'unverified',
        'details' => "{$s->beneficiary->program->name} · blocked at scan · {$s->created_at->toDateString()}",
        'logged_by' => $s->user->name,
        'amount' => null,
        'at' => $s->created_at->timestamp,
    ]);

    return Inertia::render('Admin/AssistanceLog', [
        'assistanceLogEntries' => $released->concat($blocked)->sortByDesc('at')->values(),
    ]);
}
```

These need relationships on two models:

```php
// AssistanceLog
public function beneficiary() { return $this->belongsTo(Beneficiary::class); }
public function program() { return $this->belongsTo(Program::class); }
public function logger() { return $this->belongsTo(User::class, 'logged_by'); }

// BlockedScan
public function beneficiary() { return $this->belongsTo(Beneficiary::class); }
public function user() { return $this->belongsTo(User::class); }
```

| Page | Props to send | Frontend change |
|---|---|---|
| `Dashboard` | `totals`, `recent` (4), `needsAttention`, `pendingReview` | Drop the mock imports and local filtering |
| `Admin/Analytics` | metrics, `barangays`, `programs`, `blockedThisMonth` | "Apply" calls `router.get('/admin/analytics', filters)`. Replace the hardcoded "2 this month" |
| `Admin/AssistanceLog` | `assistanceLogEntries` | Merge releases and blocked scans, newest first |

In `Analytics.jsx`, the chips show labels, so send `range` as `month`, `3months`, `year` or `custom`. For `custom`, add two date inputs that set `from` and `to`.

---

## 10. CSV and PDF export (Phase 3)

```bash
composer require barryvdh/laravel-dompdf
```

`ReportController::export` takes `type`, `format`, `from`, `to`:

```php
public function export(Request $request, AnalyticsService $analytics)
{
    $data = $request->validate([
        'type' => 'required|in:barangay,program,requirements,trend',
        'format' => 'required|in:csv,pdf',
        'from' => 'nullable|date',
        'to' => 'nullable|date|after_or_equal:from',
    ]);

    $key = ['barangay' => 'per_barangay', 'program' => 'per_program',
            'requirements' => 'requirement_status', 'trend' => 'trend'][$data['type']];
    $rows = $analytics->metrics($data)[$key];
    $name = "{$data['type']}-".now()->format('Y-m-d').".{$data['format']}";

    if ($data['format'] === 'pdf') {
        return Pdf::loadView('reports.table', ['rows' => $rows, 'title' => ucfirst($data['type'])])
            ->download($name);
    }

    return response()->streamDownload(function () use ($rows) {
        $out = fopen('php://output', 'w');
        fputcsv($out, ['Generated', now()->toDateTimeString()]);
        if ($rows->isNotEmpty()) {
            fputcsv($out, array_keys($rows->first()));
            foreach ($rows as $row) {
                fputcsv($out, array_values($row));
            }
        }
        fclose($out);
    }, $name, ['Content-Type' => 'text/csv']);
}
```

The date range affects assistance amounts and trends. The three count reports show all records.

`resources/views/reports/table.blade.php`:

```blade
<meta charset="utf-8">
<h2>{{ $title }} report</h2>
<p>Generated {{ now()->format('F j, Y g:i A') }}</p>
<table border="1" cellpadding="6" cellspacing="0" width="100%">
    @foreach ($rows as $row)
        @if ($loop->first)
            <tr>@foreach (array_keys($row) as $head)<th>{{ ucfirst($head) }}</th>@endforeach</tr>
        @endif
        <tr>@foreach ($row as $cell)<td>{{ $cell }}</td>@endforeach</tr>
    @endforeach
</table>
```

In `Reports.jsx`, make each Download button a real link to `/admin/reports/export?type=...&format=...&from=...&to=...` using a plain `<a href>`, not an Inertia `<Link>`. Remove the fake timeout and "Demo" text. Work out the dates like this:

```js
const day = (d) => d.toLocaleDateString('en-CA')
function dates(range, custom) {
  if (range === 'custom') return custom
  const now = new Date()
  const back = range === '3months' ? 2 : 0
  const from = range === 'year'
    ? new Date(now.getFullYear(), 0, 1)
    : new Date(now.getFullYear(), now.getMonth() - back, 1)
  return { from: day(from), to: day(now) }
}
```

---

## 11. Security and phone testing

Apply Fix 3 (service worker) from Fix-guide.md before using any real login.

The camera needs HTTPS on a real phone. Use a tunnel, and in `bootstrap/app.php` add this inside `withMiddleware`:

```php
$middleware->trustProxies(at: '*'); // for local tunnel testing; restrict in real deployment
```

Run `npm run build` (not `npm run dev`) and `php artisan serve` when testing through the tunnel. Set `APP_DEBUG=false` whenever others can reach the app.

---

## 12. Tests

The default `ExampleTest` will fail because `/` now redirects to login. Delete it, then run `php artisan make:test FlowTest`:

```php
class FlowTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    private function user(string $role): User
    {
        return User::where('email', "$role@example.com")->firstOrFail();
    }

    private function approved(): Beneficiary
    {
        return Beneficiary::create([
            'full_name' => 'Test Person', 'birthdate' => '1990-01-01', 'sex' => 'Female',
            'barangay_id' => Barangay::value('id'), 'contact_number' => '09170000000',
            'program_id' => Program::where('name', 'DOLE TUPAD')->value('id'),
            'livelihood_type' => 'Vending', 'status' => 'approved', 'qr_token' => 'testtoken',
            'encoded_by' => $this->user('staff')->id,
        ]);
    }

    public function test_guest_is_sent_to_login(): void
    {
        $this->get('/')->assertRedirect('/login');
    }

    public function test_staff_cannot_open_admin_pages(): void
    {
        $this->actingAs($this->user('staff'))->get('/admin/analytics')->assertRedirect('/');
    }

    public function test_second_claim_is_blocked(): void
    {
        $payload = [
            'beneficiary_id' => $this->approved()->id, 'date' => now()->toDateString(),
            'type' => 'Cash', 'amount' => 5000,
        ];

        $this->actingAs($this->user('staff'));
        $this->post('/assistance', $payload)->assertSessionHasNoErrors();
        $this->post('/assistance', $payload)->assertSessionHasErrors('amount');
        $this->assertDatabaseCount('assistance_logs', 1);
    }
}
```

```bash
php artisan test
```

---

## 13. Build order

| Order | Task | Done when |
|---|---|---|
| 1 | Steps 1-2: setup, database, seed | `migrate:fresh --seed` runs clean |
| 2 | Steps 3-4: login and routes (add controllers as you go) | Both accounts log in, staff is blocked from admin pages |
| 3 | Step 5: register and upload | A new record and its files appear on the profile |
| 4 | Step 6: review and approve | A QR appears after approval |
| 5 | Step 7: scan and log | A repeat claim is blocked |
| 6 | Steps 8-9: staff and analytics | No page imports `mock.js`, so delete it |
| 7 | Steps 10-12: export, security, tests | Files open, tests pass, phone test works |

Until a controller exists, comment out its routes so the app still loads.

---

## 14. Group decisions to confirm

This guide assumes the following. Change the code if your group decides otherwise.

1. Claim limits are per program per calendar year: TUPAD 1, SLP 2, Kabuhayan 1.
2. Each beneficiary belongs to one program.
3. Releases can only be dated within the current year.
4. Field Staff can see all records.
5. "Notify Field Staff" means the in-app "Needs attention" list.
6. Staff Accounts is in scope (add it to PRD.md and SPEC.md so your documents match the app).

<?php

namespace App\Http\Controllers;

use App\Models\Barangay;
use App\Models\Beneficiary;
use App\Models\Program;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class BeneficiaryController extends Controller
{
    public function index()
    {
        return Inertia::render('Beneficiaries/Index', [
            'beneficiaries' => Beneficiary::latest()->get()->map->toProps(),
            'barangays'     => Barangay::orderBy('id')->pluck('name'),
        ]);
    }

    public function create()
    {
        return Inertia::render('Beneficiaries/Create', [
            'barangays' => Barangay::orderBy('id')->pluck('name'),
            'programs'  => Program::all(['id', 'name']),
        ]);
    }

    public function store(Request $request)
    {
        $request->merge(['full_name' => Str::squish((string) $request->full_name)]);

        $data = $request->validate([
            'full_name' => [
                'required', 'min:2', 'max:120',
                Rule::unique('beneficiaries')->where(
                    fn ($q) => $q->whereDate('birthdate', $request->birthdate)
                ),
            ],
            'birthdate'       => 'required|date|before:today',
            'sex'             => 'required|in:Male,Female',
            'barangay'        => 'required|exists:barangays,name',
            'contact_number'  => ['required', 'regex:/^09\d{9}$/'],
            'program'         => 'required|exists:programs,name',
            'livelihood_type' => 'required|max:120',
        ], [
            'full_name.unique' => 'This person is already registered.',
        ]);

        $beneficiary = DB::transaction(function () use ($data, $request) {
            $b = Beneficiary::create([
                ...Arr::except($data, ['barangay', 'program']),
                'barangay_id' => Barangay::where('name', $data['barangay'])->value('id'),
                'program_id'  => Program::where('name', $data['program'])->value('id'),
                'encoded_by'  => $request->user()->id,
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
        return Inertia::render('Beneficiaries/Show', [
            'beneficiary' => $beneficiary->toProps(),
        ]);
    }
}

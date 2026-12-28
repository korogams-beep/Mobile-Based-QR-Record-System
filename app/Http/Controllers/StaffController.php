<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class StaffController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/StaffIndex', [
            'staffAccounts' => User::orderBy('name')
                ->get(['id', 'name', 'email', 'role', 'status']),
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/StaffForm');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'     => 'required|max:120',
            'email'    => 'required|email|unique:users',
            'role'     => 'required|in:staff,admin',
            'password' => 'required|min:8',
        ]);

        User::create($data + ['must_change_password' => true]);

        return redirect('/admin/staff')->with('success', 'Account created.');
    }

    public function edit(User $staff)
    {
        return Inertia::render('Admin/StaffForm', [
            'staff' => $staff->only('id', 'name', 'email', 'role', 'status'),
        ]);
    }

    public function update(Request $request, User $staff)
    {
        $data = $request->validate([
            'name'     => 'required|max:120',
            'email'    => ['required', 'email', Rule::unique('users')->ignore($staff)],
            'role'     => 'required|in:staff,admin',
            'status'   => 'required|in:active,disabled',
            'password' => 'nullable|min:8',
        ]);

        // Guard: cannot demote or disable your own account
        if ($staff->is($request->user()) &&
            ($data['role'] !== 'admin' || $data['status'] !== 'active')) {
            return back()->withErrors(['role' => 'You cannot disable or demote your own account.']);
        }

        if (empty($data['password'])) {
            unset($data['password']);
        } else {
            // Admin resetting someone else's password forces a change on next login
            $data['must_change_password'] = ! $staff->is($request->user());
        }

        $staff->update($data);

        return redirect('/admin/staff')->with('success', 'Account updated.');
    }
}

<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class AuthController extends Controller
{
    public function showLogin()
    {
        return Inertia::render('Auth/Login');
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        if (! Auth::attempt(['email' => $data['email'], 'password' => $data['password'], 'status' => 'active'])) {
            return back()->withErrors(['email' => 'Incorrect email or password, or account is disabled.']);
        }

        $request->session()->regenerate();

        // If the user must change their password, EnsureRole will redirect them there.
        return redirect()->intended('/');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }

    public function showChangePassword()
    {
        return Inertia::render('Auth/ChangePassword');
    }

    public function changePassword(Request $request)
    {
        $data = $request->validate([
            'password' => 'required|string|min:8|confirmed',
        ]);

        $request->user()->update([
            'password'             => $data['password'],  // hashed by the model cast
            'must_change_password' => false,
        ]);

        return redirect('/')->with('success', 'Password changed.');
    }
}

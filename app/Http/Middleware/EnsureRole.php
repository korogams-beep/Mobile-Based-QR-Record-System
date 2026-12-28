<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): mixed
    {
        $user = $request->user();

        // Not logged in — send to login (preserves the intended URL for redirect after login)
        if (! $user) {
            return redirect()->guest('/login');
        }

        // Account disabled — log out and send to login
        if ($user->status !== 'active') {
            Auth::logout();
            return redirect('/login')->withErrors(['email' => 'Your account has been disabled.']);
        }

        // Wrong role for this route
        if (! in_array($user->role, $roles)) {
            return redirect('/')->with('error', 'You do not have access to that page.');
        }

        // Must change password — redirect everywhere except the password page itself
        if ($user->must_change_password && ! $request->is('password')) {
            return redirect('/password');
        }

        return $next($request);
    }
}

<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): mixed
    {
        // UI phase: role comes from the session.
        // Backend phase: swap this one line to $request->user()?->role
        $role = $request->session()->get('demo_role');

        if (! $role) {
            return redirect('/login');
        }

        if (! in_array($role, $roles)) {
            return redirect('/')->with('error', 'You do not have access to that page.');
        }

        return $next($request);
    }
}

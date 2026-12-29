<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRegistrationEnabled
{
    // 404 invece di 403: con la registrazione disattivata le rotte non devono risultare esistenti.
    public function handle(Request $request, Closure $next): Response
    {
        abort_unless(config('auth.registration_enabled'), 404);

        return $next($request);
    }
}

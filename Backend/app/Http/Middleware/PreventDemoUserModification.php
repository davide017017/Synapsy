<?php

namespace App\Http\Middleware;

use ApiResponse;
use Closure;
use Illuminate\Http\Request;

class PreventDemoUserModification
{
    /**
     * Blocca le richieste di scrittura dell'utente demo. Usa la colonna is_demo,
     * non l'email, così vale per qualsiasi utente demo.
     */
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if ($user && $user->is_demo && ! in_array($request->method(), ['GET', 'HEAD'])) {
            $message = "L'utente demo non può essere modificato";

            return $request->expectsJson()
                ? ApiResponse::error($message, null, 403)
                : abort(403, $message);
        }

        return $next($request);
    }
}

<?php

namespace Modules\User\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Hash;

class ApiLoginController extends Controller
{
    /** Restituisce un token Bearer in JSON, senza cookie. */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        $user = \Modules\User\Models\User::where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user,
        ]);
    }

    /** Revoca solo il token corrente. */
    public function logout(Request $request)
    {
        optional($request->user()?->currentAccessToken())->delete();

        return response()->json(['message' => 'Logout effettuato']);
    }

    /**
     * Revoca il token corrente e ne emette uno nuovo: il frontend lo chiama
     * quando la sessione NextAuth si avvicina alla scadenza.
     */
    public function refreshToken(Request $request)
    {
        $user = $request->user();

        $request->user()->currentAccessToken()->delete();

        $newToken = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'token' => $newToken,
            'user'  => $user,
        ]);
    }
}

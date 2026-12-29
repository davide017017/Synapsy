<?php

return [

    'defaults' => [
        'guard' => env('AUTH_GUARD', 'web'),
        'passwords' => env('AUTH_PASSWORD_BROKER', 'users'),
    ],

    'guards' => [
        'web' => [
            'driver' => 'session',
            'provider' => 'users',
        ],

        'api' => [
            'driver' => 'sanctum',
            'provider' => 'users',
        ],
    ],

    'providers' => [
        'users' => [
            'driver' => 'eloquent',
            'model' => Modules\User\Models\User::class,
        ],
    ],

    'passwords' => [
        'users' => [
            'provider' => 'users',
            'table' => env('AUTH_PASSWORD_RESET_TOKEN_TABLE', 'password_reset_tokens'),
            'expire' => 60,     // validità del token in minuti
            'throttle' => 60,   // attesa in secondi tra le richieste
        ],
    ],

    // Registrazione pubblica (API e web): disattivata salvo REGISTRATION_ENABLED=true.
    'registration_enabled' => (bool) env('REGISTRATION_ENABLED', false),

    'password_timeout' => env('AUTH_PASSWORD_TIMEOUT', 10800), // secondi (3 ore)

];

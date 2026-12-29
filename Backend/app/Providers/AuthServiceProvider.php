<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * Vuota: le policy sono registrate nei rispettivi moduli.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
    ];

    public function boot(): void
    {
    }
}

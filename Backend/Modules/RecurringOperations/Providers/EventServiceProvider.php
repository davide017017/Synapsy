<?php

namespace Modules\RecurringOperations\Providers;

use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    /** @var array<string, array<int, string>> */
    protected $listen = [];

    /** @var bool */
    protected static $shouldDiscoverEvents = true;

    // Vuoto: evita che ogni modulo registri di nuovo il listener per la verifica email.
    protected function configureEmailVerification(): void {}
}

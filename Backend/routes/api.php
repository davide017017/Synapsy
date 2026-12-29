<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RecurringWebhookController;

// Rotte machine-to-machine protette da CRON_SECRET, senza Sanctum: le chiama un cron esterno
// dove lo scheduler non è affidabile (es. hosting che va in sleep).
Route::prefix('v1/internal')->group(function () {
    Route::get('process-recurring', [RecurringWebhookController::class, 'process'])
        ->name('internal.process-recurring');
});

<?php

use Illuminate\Support\Facades\Route;
use Modules\RecurringOperations\Http\Controllers\RecurringCatchUpController;
use Modules\RecurringOperations\Http\Controllers\RecurringOperationController as C;

// Il RouteServiceProvider del modulo aggiunge già il prefisso '/api' e il nome 'api.'.

Route::middleware(['auth:sanctum'])
    ->prefix('v1/recurring-operations')
    ->name('recurring-operations.')
    ->group(function () {

        Route::post('/catch-up', [RecurringCatchUpController::class, 'catchUp'])->name('catch-up');

        Route::get('/', [C::class, 'index'])->name('index');
        Route::post('/', [C::class, 'store'])->name('store');

        Route::patch('/move-category', [C::class, 'moveCategory'])->name('move-category');
        Route::get('/next-occurrences', [C::class, 'getNextOccurrences'])->name('next-occurrences');

        Route::get('/{recurring_operation}', [C::class, 'show'])
            ->whereNumber('recurring_operation')->name('show');

        Route::match(['put', 'patch'], '/{recurring_operation}', [C::class, 'update'])
            ->whereNumber('recurring_operation')->name('update');

        Route::delete('/{recurring_operation}', [C::class, 'destroy'])
            ->whereNumber('recurring_operation')->name('destroy');
    });

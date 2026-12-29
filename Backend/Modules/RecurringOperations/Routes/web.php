<?php

use Illuminate\Support\Facades\Route;
use Modules\RecurringOperations\Http\Controllers\RecurringOperationController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('recurring-operations', RecurringOperationController::class)->names('recurring-operations');
});

<?php

use Illuminate\Support\Facades\Route;
use Modules\FinancialOverview\Http\Controllers\FinancialOverviewController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/financial-overview', [FinancialOverviewController::class, 'indexWeb'])
        ->name('financial-overview.index');
});

<?php

use Illuminate\Support\Facades\Route;
use Modules\FinancialOverview\Http\Controllers\FinancialOverviewController;

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function () {
  Route::get('financialoverview', [FinancialOverviewController::class, 'indexApi'])
    ->name('financialoverview.index');
  Route::get('financialoverview/upcoming', [FinancialOverviewController::class, 'upcomingApi'])
    ->name('financialoverview.upcoming');
});

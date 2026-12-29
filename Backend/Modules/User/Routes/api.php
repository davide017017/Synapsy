<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Modules\User\Http\Controllers\ApiChangePasswordController;
use Modules\User\Http\Controllers\ApiForgotPasswordController;
use Modules\User\Http\Controllers\ApiLoginController;
use Modules\User\Http\Controllers\ApiRegisterController;
use Modules\User\Http\Controllers\ApiResetPasswordController;
use Modules\User\Http\Controllers\ApiVerifyEmailController;
use Modules\User\Http\Controllers\DashboardController;
use Modules\User\Http\Controllers\ProfileController;
use Modules\User\Http\Controllers\VerifyPendingEmailController;
use Modules\User\Support\AvatarPresets;

Route::prefix('v1')->group(function () {
    Route::get('avatars', fn () => response()->json(AvatarPresets::all()));

    Route::post('login', [ApiLoginController::class, 'login'])
        ->middleware('throttle:5,1')
        ->name('login');
    Route::post('register', [ApiRegisterController::class, 'register'])
        ->middleware(['registration-enabled', 'throttle:5,1'])
        ->name('register');
    Route::get('verify-email/{id}/{hash}', ApiVerifyEmailController::class)
        ->name('verification.verify');
    Route::post('forgot-password', [ApiForgotPasswordController::class, 'sendResetLink'])
        ->middleware('throttle:5,1')
        ->name('forgot-password');
    Route::post('reset-password', [ApiResetPasswordController::class, 'reset'])
        ->middleware('throttle:5,1')
        ->name('reset-password');
    Route::get('verify-new-email/{id}/{hash}', VerifyPendingEmailController::class)
        ->name('verification.pending-email');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [ApiLoginController::class, 'logout'])
            ->name('logout');
        Route::post('refresh-token', [ApiLoginController::class, 'refreshToken'])
            ->name('refresh-token');
        Route::get('me', fn (Request $r) => $r->user())
            ->name('me.show');
        Route::middleware('block-demo-user')->group(function () {
            Route::put('profile', [ProfileController::class, 'update'])
                ->name('profile.update');
            Route::put('profile/change-password', [ApiChangePasswordController::class, 'update'])
                ->name('profile.change-password');
            Route::delete('profile/pending-email', [ProfileController::class, 'cancelPendingEmail'])
                ->name('profile.pending-email.cancel');
            Route::post('profile/pending-email/resend', [ProfileController::class, 'resendPendingEmail'])
                ->name('profile.pending-email.resend');
            Route::delete('profile', [ProfileController::class, 'destroy'])
                ->name('profile.destroy');
        });
        Route::get('profile', [ProfileController::class, 'show'])
            ->name('profile.show');
        Route::post('profile/reseed-demo-data', [ProfileController::class, 'reseedDemoData'])
            ->name('profile.reseed-demo-data');
        Route::get('dashboard', [DashboardController::class, 'index'])
            ->name('dashboard.index');
    });
});

<?php

use Illuminate\Support\Facades\Route;
use Modules\DBCore\Http\Controllers\BackupController;

// Il controllo isAdmin() è nel controller.
Route::middleware(['auth:sanctum'])
    ->prefix('v1/admin')
    ->group(function () {
        Route::post('backup', [BackupController::class, 'create']);

        Route::get('backups', [BackupController::class, 'index']);

        Route::get('backups/{filename}/download', [BackupController::class, 'download'])
            ->where('filename', '.+');

        Route::delete('backups/{filename}', [BackupController::class, 'destroy'])
            ->where('filename', '.+');
    });

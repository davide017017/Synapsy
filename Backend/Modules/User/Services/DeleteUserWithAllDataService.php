<?php

declare(strict_types=1);

namespace Modules\User\Services;

use Modules\User\Models\User;
use Illuminate\Support\Facades\DB;

class DeleteUserWithAllDataService
{
  /** Elimina definitivamente l'utente e tutti i dati collegati (hard delete, irreversibile). */
  public static function run(User $user): void
  {
    $userId = $user->id;

    if (DB::getSchemaBuilder()->hasTable('audit_logs')) {
      DB::table('audit_logs')
        ->where('user_id', $userId)
        ->update(['user_id' => null]);
    }

    DB::table('financial_snapshots')->where('user_id', $userId)->delete();
    DB::table('spese')->where('user_id', $userId)->delete();
    DB::table('entrate')->where('user_id', $userId)->delete();
    DB::table('recurring_operations')->where('user_id', $userId)->delete();
    DB::table('categories')->where('user_id', $userId)->delete();

    $user->forceDelete();
  }
}

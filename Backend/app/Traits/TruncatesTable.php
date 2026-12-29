<?php

namespace App\Traits;

use Illuminate\Support\Facades\Schema;
use Modules\DBCore\Support\SeedingGuard;

trait TruncatesTable
{
    /**
     * Svuota la tabella del modello disattivando temporaneamente i vincoli FK.
     *
     * @param  class-string<\Illuminate\Database\Eloquent\Model>  $modelClass
     */
    public function clearTable(string $modelClass): void
    {
        SeedingGuard::ensureSafe();

        Schema::disableForeignKeyConstraints();
        $modelClass::truncate();
        Schema::enableForeignKeyConstraints();
    }
}

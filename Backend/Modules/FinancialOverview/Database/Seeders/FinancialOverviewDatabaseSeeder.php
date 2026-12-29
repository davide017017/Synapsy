<?php

namespace Modules\FinancialOverview\Database\Seeders;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;

/**
 * Il modulo non ha dati da inserire.
 */
class FinancialOverviewDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        Model::withoutEvents(function () {
            echo "ℹ️  Nessuna operazione di seeding definita per FinancialOverview.\n";
        });
    }
}

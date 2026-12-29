<?php

namespace Modules\DBCore\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class CreateDatabaseCommand extends Command
{
    /** @var string */
    protected $signature = 'custom:database-create';

    /** @var string */
    protected $description = 'Controlla se il database configurato esiste, e lo crea se non esiste';

    public function handle(): void
    {
        $dbName = env('DB_DATABASE', 'synapsi_db_core');

        // CREATE DATABASE va eseguito connessi a un altro database (postgres)
        config(['database.connections.pgsql.database' => 'postgres']);

        try {
            \DB::statement("CREATE DATABASE \"$dbName\"");
            $this->info("✅ Database `$dbName` pronto.");

            config(['database.connections.pgsql.database' => $dbName]);

            \DB::purge('pgsql');
            \DB::reconnect('pgsql');
        } catch (\Exception $e) {
            $this->error('❌ Errore nella creazione del database: '.$e->getMessage());
        }
    }
}

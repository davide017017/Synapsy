<?php

namespace Modules\DBCore\Console\Commands;

use Illuminate\Console\Command;
use Modules\DBCore\Support\SeedingGuard;

class SeedAllCommand extends Command
{
    protected $signature = 'custom:seed-all';

    protected $description = 'Esegue tutti i DBSeeder dei moduli principali.';

    public function handle(): void
    {
        SeedingGuard::ensureSafe();

        $this->info('🚀 Avvio del seeding di tutti i moduli...');

        $seeders = [
            \Modules\User\Database\Seeders\UserDBSeeder::class,
            \Modules\Categories\Database\Seeders\CategoriesDBSeeder::class,
            \Modules\Entrate\Database\Seeders\EntrateDBSeeder::class,
            \Modules\Spese\Database\Seeders\SpeseDBSeeder::class,
            \Modules\RecurringOperations\Database\Seeders\RecurringOperationsDBSeeder::class,
        ];

        foreach ($seeders as $seeder) {
            $this->call('db:seed', ['--class' => $seeder]);
        }

        $this->info('✅ Seeding completato con successo!');
    }
}

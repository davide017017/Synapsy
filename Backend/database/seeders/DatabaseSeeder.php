<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(\Modules\DBCore\Database\Seeders\DatabaseSeeder::class);
    }
}

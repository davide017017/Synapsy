<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Categories\Models\Category;
use Modules\User\Models\User;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class DatabaseSeederTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function full_seeder_creates_users_and_categories(): void
    {
        // Il seeder svuota le tabelle: deve girare solo sul DB sqlite di test.
        $this->assertSame('sqlite', config('database.connections.' . config('database.default') . '.driver'));

        $this->seed(DatabaseSeeder::class);

        $this->assertGreaterThan(0, User::count());
        $this->assertGreaterThan(0, Category::count());
    }

    #[Test]
    public function seed_all_command_runs_module_seeders(): void
    {
        $this->assertSame('sqlite', config('database.connections.' . config('database.default') . '.driver'));

        $this->artisan('custom:seed-all')->assertSuccessful();

        $this->assertGreaterThan(0, User::count());
        $this->assertGreaterThan(0, Category::count());
    }
}

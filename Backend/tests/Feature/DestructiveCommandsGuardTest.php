<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Categories\Database\Seeders\CategoriesDBSeeder;
use Modules\Categories\Models\Category;
use Modules\User\Models\User;
use PHPUnit\Framework\Attributes\Test;
use RuntimeException;
use Tests\TestCase;

class DestructiveCommandsGuardTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function single_seeder_does_not_truncate_in_production(): void
    {
        $category = Category::factory()->create();
        $this->app['env'] = 'production';

        try {
            $this->artisan('db:seed', ['--class' => CategoriesDBSeeder::class, '--force' => true])->run();
            $this->fail('Il seeder doveva essere bloccato.');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('production', $e->getMessage());
        }

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    #[Test]
    public function database_drop_is_blocked_in_production(): void
    {
        $user = User::factory()->create();
        $this->app['env'] = 'production';

        $this->expectException(RuntimeException::class);

        try {
            $this->artisan('custom:database-drop')->run();
        } finally {
            $this->assertDatabaseHas('users', ['id' => $user->id]);
        }
    }

    #[Test]
    public function database_reset_is_blocked_in_production(): void
    {
        $user = User::factory()->create();
        $this->app['env'] = 'production';

        $this->expectException(RuntimeException::class);

        try {
            $this->artisan('custom:database-reset')->run();
        } finally {
            $this->assertDatabaseHas('users', ['id' => $user->id]);
        }
    }
}

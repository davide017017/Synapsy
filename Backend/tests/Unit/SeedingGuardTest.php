<?php

namespace Tests\Unit;

use Modules\DBCore\Support\SeedingGuard;
use PHPUnit\Framework\Attributes\Test;
use RuntimeException;
use Tests\TestCase;

class SeedingGuardTest extends TestCase
{
    #[Test]
    public function seeding_is_blocked_in_production(): void
    {
        $this->app['env'] = 'production';

        $this->expectException(RuntimeException::class);
        SeedingGuard::ensureSafe();
    }

    #[Test]
    public function seeding_is_blocked_on_remote_database(): void
    {
        config([
            'database.default' => 'mysql',
            'database.connections.mysql.url' => null,
            'database.connections.mysql.host' => 'db.example.invalid',
        ]);

        $this->expectException(RuntimeException::class);
        SeedingGuard::ensureSafe();
    }

    #[Test]
    public function seeding_is_blocked_when_db_url_is_remote(): void
    {
        config([
            'database.default' => 'mysql',
            'database.connections.mysql.url' => 'mysql://user@db.example.invalid:3306/app',
            'database.connections.mysql.host' => '127.0.0.1',
        ]);

        $this->expectException(RuntimeException::class);
        SeedingGuard::ensureSafe();
    }

    #[Test]
    public function seeding_is_allowed_on_local_host(): void
    {
        config([
            'database.default' => 'mysql',
            'database.connections.mysql.url' => null,
            'database.connections.mysql.host' => '127.0.0.1',
        ]);

        SeedingGuard::ensureSafe();
        $this->addToAssertionCount(1);
    }
}

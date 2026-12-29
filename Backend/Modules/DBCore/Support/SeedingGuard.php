<?php

namespace Modules\DBCore\Support;

use RuntimeException;

/**
 * Blocca il seeding fuori da un ambiente locale: i seeder svuotano le tabelle.
 */
class SeedingGuard
{
    private const LOCAL_HOSTS = ['127.0.0.1', 'localhost'];

    public static function ensureSafe(): void
    {
        if (app()->environment('production')) {
            throw new RuntimeException('Seeding non consentito: APP_ENV è production.');
        }

        $name = config('database.default');
        $connection = config("database.connections.{$name}", []);

        if (($connection['driver'] ?? null) === 'sqlite') {
            return;
        }

        // DB_URL, se presente, ha la precedenza su DB_HOST.
        $host = ! empty($connection['url'])
            ? parse_url($connection['url'], PHP_URL_HOST)
            : ($connection['host'] ?? null);

        if (! is_string($host) || ! in_array($host, self::LOCAL_HOSTS, true)) {
            throw new RuntimeException(
                "Seeding non consentito: la connessione '{$name}' non punta a un database locale (ammessi sqlite, 127.0.0.1, localhost)."
            );
        }
    }
}

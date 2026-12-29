# Synapsy Finance - Backend

API REST in Laravel per la gestione di entrate, spese, categorie e operazioni ricorrenti.

## Panoramica

- CRUD per entrate, spese, categorie e operazioni ricorrenti
- Panoramica finanziaria e dashboard
- Autenticazione con token Bearer (Laravel Sanctum)
- Architettura a moduli (`nwidart/laravel-modules`), descritta in [ARCHITECTURE.md](ARCHITECTURE.md)
- Tutte le rotte API sono sotto il prefisso `/api/v1`. L'elenco è in [API/ROUTES.md](API/ROUTES.md).

## Avvio rapido

```bash
cd Backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8484
```

In alternativa `composer dev` avvia insieme server, queue worker e Vite.

Le variabili d'ambiente principali (`APP_URL`, `FRONTEND_URL`, `DB_*`, `CORS_DEV_ORIGINS`) sono descritte in [Configurazione_Ambienti.MD](Configurazione_Ambienti.MD).

## Database

```bash
php artisan migrate                 # applica le migrazioni
php artisan migrate:rollback        # annulla l'ultimo batch
php artisan migrate:fresh --seed    # ricrea lo schema e popola i dati
php artisan db:seed                 # esegue solo i seeder
```

I seeder dei moduli si trovano in `Modules/*/Database/Seeders`. Il seeder degli utenti non viene eseguito in ambiente `production`.

Comandi Artisan utili:

| Comando | Descrizione |
| ------- | ----------- |
| `custom:generate-recurring-operations` | genera entrate e spese dalle operazioni ricorrenti |
| `demo:reseed` | ripristina i dati dell'utente demo |
| `custom:seed-all` | esegue tutti i seeder |
| `routes:export-api-json`, `routes:export-api-md` | rigenerano la documentazione delle rotte (vedi [API/README.md](API/README.md)) |

## Autenticazione

- `POST /api/v1/login` restituisce un token.
- La registrazione pubblica (`POST /api/v1/register` e la pagina `/register`) è disattivata di default: con `REGISTRATION_ENABLED=false` quelle rotte rispondono 404. Gli utenti si creano con `php artisan user:create`.
- Il token va inviato nell'header `Authorization: Bearer <token>`.
- Le rotte protette usano il middleware `auth:sanctum`.
- `POST /api/v1/refresh-token` rinnova il token, `POST /api/v1/logout` lo revoca.
- Sono disponibili anche la verifica email, il reset password e il cambio email.

## Utente demo

Il middleware `PreventDemoUserModification` (alias `block-demo-user`) blocca le modifiche al profilo dell'utente demo. È registrato in `bootstrap/app.php` e verificato da `tests/Feature/DemoUserProtectionTest.php`.

## Test

```bash
php artisan test                       # tutti i test
php artisan test --filter=NomeTest     # un singolo test o suite
php artisan test --testsuite=Feature   # solo i Feature test
```

- I test usano SQLite in memoria (configurato in `phpunit.xml`).
- Ci sono test in `tests/Feature`, `tests/Unit` e `Modules/*/tests`.
- Con Xdebug installato, i test sono più rapidi disattivandolo: `XDEBUG_MODE=off php artisan test`.

## Documentazione

- [Architettura](ARCHITECTURE.md)
- [Configurazione ambienti](Configurazione_Ambienti.MD)
- [API](API/README.md)

## Licenza

Distribuito sotto licenza MIT.

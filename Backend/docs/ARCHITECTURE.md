# Architettura

Il backend è un'applicazione Laravel organizzata in moduli con `nwidart/laravel-modules`. Ogni dominio applicativo è isolato in una cartella sotto `Modules/`, con controller, model, servizi, rotte, migrazioni, seeder e test propri.

## Moduli

| Modulo | Contenuto |
| ------ | --------- |
| `User` | utenti, autenticazione, profilo, avatar, dashboard |
| `Categories` | categorie personali per entrate e spese |
| `Entrate` | movimenti di entrata |
| `Spese` | movimenti di spesa |
| `RecurringOperations` | operazioni ricorrenti e generazione dei movimenti |
| `FinancialOverview` | panoramica finanziaria e snapshot aggregati |
| `AuditTrail` | registro delle azioni (model e servizi, senza rotte esposte) |
| `DBCore` | comandi Artisan di gestione del database e reseed dei dati demo |

Il codice condiviso (middleware, trait, comandi generici) si trova in `app/`.

## Rotte

- Tutte le rotte API hanno il prefisso `/api/v1` e sono definite in `Modules/*/Routes/api.php`.
- Le rotte protette usano il middleware `auth:sanctum`.
- Le rotte di scrittura sul profilo usano anche `block-demo-user`.
- L'elenco completo è in [API/ROUTES.md](API/ROUTES.md).

## Database

- In sviluppo: MySQL (configurazione di `.env.example`). È supportato anche PostgreSQL.
- Nei test: SQLite in memoria.
- Gli importi sono salvati come decimali; le relazioni verso l'utente e la categoria usano chiavi esterne.

Schema ER semplificato:

![Schema ER](images/schema-er.png)

```mermaid
erDiagram
    users ||--o{ categories : owns
    users ||--o{ entrate : owns
    users ||--o{ spese : owns
    users ||--o{ recurring_operations : owns
    users ||--o{ financial_snapshots : owns
    users ||--o{ audit_logs : logs
    categories ||--o{ entrate : categorizes
    categories ||--o{ spese : categorizes
    categories ||--o{ recurring_operations : categorizes
```

### Tabelle principali

| Tabella | Scopo | Colonne chiave |
| ------- | ----- | -------------- |
| `users` | utenti e credenziali | `id`, `username`, `email`, `is_admin`, `deleted_at` |
| `categories` | categorie per entrate e spese | `id`, `user_id`, `name`, `type` |
| `entrate` | movimenti di entrata | `id`, `user_id`, `category_id`, `amount`, `date` |
| `spese` | movimenti di spesa | `id`, `user_id`, `category_id`, `amount`, `date` |
| `recurring_operations` | operazioni ricorrenti | `id`, `user_id`, `category_id`, `type`, `amount`, `next_occurrence_date` |
| `financial_snapshots` | snapshot aggregati per periodo | `id`, `user_id`, `period_type`, `period_start_date` |
| `audit_logs` | registro delle azioni | `id`, `user_id`, `action`, `auditable_type`, `auditable_id` |
| `personal_access_tokens` | token API (Sanctum) | `id`, `tokenable_id`, `name`, `token` |

Le tabelle `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `password_reset_tokens` e `migrations` sono quelle standard di Laravel.

## Flussi principali

**Creazione di un movimento**

1. `POST /api/v1/entrate` oppure `POST /api/v1/spese`.
2. Validazione tramite Form Request.
3. Il servizio del modulo salva il movimento associandolo alla categoria.
4. Risposta JSON con la risorsa creata.

**Operazioni ricorrenti**

1. Il comando `custom:generate-recurring-operations` legge le operazioni attive con data di scadenza raggiunta.
2. Per ciascuna accoda un job `ProcessRecurringOperation`.
3. Il job genera le entrate o le spese corrispondenti e aggiorna `next_occurrence_date` in base alla frequenza.

## Servizi e code

- La logica di dominio è nelle classi Service dei moduli; i controller restano sottili.
- Le operazioni asincrone usano la coda Laravel (`QUEUE_CONNECTION=database`).

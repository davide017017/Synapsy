# API

Le API del backend sono REST e restituiscono JSON. Tutte le rotte hanno il prefisso `/api/v1`.

## Autenticazione

1. `POST /api/v1/login` restituisce un token. `POST /api/v1/register` crea l'account solo se `REGISTRATION_ENABLED=true`, altrimenti risponde 404.
2. Il token va inviato in ogni richiesta protetta:

   ```http
   Authorization: Bearer <token>
   Accept: application/json
   ```

3. `POST /api/v1/refresh-token` rinnova il token, `POST /api/v1/logout` lo revoca.

Le rotte di login, registrazione e recupero password hanno un limite di richieste al minuto.

## Elenco delle rotte

- [ROUTES.md](ROUTES.md): tabelle per modulo
- [ROUTES.json](ROUTES.json): stesso contenuto in formato JSON

Entrambi i file sono generati da comandi Artisan. Dopo aver modificato le rotte, rigenerarli dalla cartella `Backend`:

```bash
composer routes:export
```

Che equivale a:

```bash
php artisan routes:export-api-json --path=docs/API/ROUTES.json --prefix=/api/v1
php artisan routes:export-api-md --path=docs/API/ROUTES.md --prefix=/api/v1
```

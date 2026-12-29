# Configurazione ambienti

## Sviluppo web in locale

Scenario: backend Laravel e frontend Next.js sulla stessa macchina.

NextAuth esegue le chiamate di login lato server (Node.js), quindi gli URL del backend devono essere raggiungibili dal server locale. In sviluppo web usare `localhost` o `127.0.0.1`, non l'IP della rete locale.

### Backend (`Backend/.env`)

```env
APP_URL=http://127.0.0.1:8484
SERVER_PORT=8484
FRONTEND_URL=http://localhost:3000
CORS_DEV_ORIGINS=
REGISTRATION_ENABLED=false
```

### Frontend (`Frontend-nextjs/.env.local`)

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<stringa casuale>
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8484
NEXT_PUBLIC_REGISTRATION_ENABLED=false
```

Da evitare in sviluppo web:

```env
NEXT_PUBLIC_API_BASE_URL=http://192.168.x.x:8484
```

Il browser raggiunge l'IP di rete locale, ma le chiamate lato server di NextAuth possono andare in timeout. Il risultato tipico è un errore `fetch failed` o `401` al login.

## Accesso da altri dispositivi (mobile, PWA)

L'IP di rete locale (`192.168.x.x`) serve solo quando l'app viene aperta da un altro dispositivo, per esempio da un telefono. In questo caso:

1. Avviare il backend in ascolto su tutte le interfacce:

   ```bash
   php artisan serve --host=0.0.0.0 --port=8484
   ```

2. Aggiungere le origini del frontend a `CORS_DEV_ORIGINS` nel `.env` del backend. È una lista separata da virgole:

   ```env
   CORS_DEV_ORIGINS=http://192.168.x.x:3000,http://192.168.x.x:8083
   ```

3. Nell'app mobile impostare `API_BASE_URL=http://192.168.x.x:8484/api/v1` nel file `Mobile/.env`.
4. Verificare che il firewall permetta le connessioni sulla porta usata.

## Registrazione pubblica

La registrazione è disattivata di default.

- Backend: `REGISTRATION_ENABLED=true` abilita `POST /api/v1/register` e la pagina `/register`; con `false` rispondono 404.
- Frontend: `NEXT_PUBLIC_REGISTRATION_ENABLED=true` mostra pulsante e modale di registrazione nel login.

Le due variabili vanno attivate insieme. Con la registrazione disattivata gli utenti si creano da terminale:

```bash
php artisan user:create
```

Login, accesso demo e reset password non dipendono da queste variabili.

## Origini CORS

Le origini ammesse sono definite in `config/cors.php`:

- `http://localhost:3000`, `http://localhost:3001` e `http://localhost:8083`
- il valore di `FRONTEND_URL`
- le preview Vercel del frontend
- le origini elencate in `CORS_DEV_ORIGINS`

## Deploy del frontend

Il frontend è pensato per il deploy su Vercel:

1. Importare il repository selezionando la cartella `Frontend-nextjs`.
2. Impostare le variabili d'ambiente.
3. Usare `npm run build` come comando di build.

| Variabile | Descrizione |
| --------- | ----------- |
| `NEXT_PUBLIC_API_BASE_URL` | URL del backend Laravel |
| `NEXTAUTH_URL` | URL pubblico del frontend |
| `NEXTAUTH_SECRET` | segreto per la firma delle sessioni NextAuth |
| `NEXT_PUBLIC_CDN_URL` | URL base per immagini e avatar |
| `NEXT_PUBLIC_BETA` | mostra il badge "Beta" (attivo salvo valore `false`) |
| `NEXT_PUBLIC_REGISTRATION_ENABLED` | mostra pulsante e modale di registrazione nel login (`true`/`false`, default `false`) |

Sul backend, `FRONTEND_URL` deve corrispondere all'URL pubblico del frontend, altrimenti le richieste vengono bloccate dal CORS.

In un ambiente self-hosted: `npm run build` seguito da `npm run start`.

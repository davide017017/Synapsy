# Synapsy Finance

Applicazione per la gestione delle finanze personali: entrate, spese, categorie e operazioni ricorrenti, con statistiche e panoramica del calendario.

Il progetto è un monorepo con tre parti:

- **Backend**: API REST in Laravel, organizzata in moduli.
- **Frontend**: web app in Next.js.
- **Mobile**: app Expo / React Native, in fase iniziale.

## Screenshot

<img src="./Frontend-nextjs/public/images/ScreenS.webp" alt="Screenshot di Synapsy" width="600" />

## Demo

Web app: [https://synapsy-dev.vercel.app/](https://synapsy-dev.vercel.app/)

È disponibile un accesso demo per esplorare le funzionalità senza registrazione. Per l'utente demo le modifiche al profilo sono disabilitate.

## Stack

| Parte    | Tecnologie |
| -------- | ---------- |
| Backend  | PHP ^8.2, Laravel ^12.0, Laravel Sanctum ^4.1, nwidart/laravel-modules ^12.0 |
| Frontend | Next.js ^15.5.28, React 18.2.0, TypeScript 5.5.4, Tailwind CSS 3.4.17, NextAuth ^4.24.15 |
| Mobile   | Expo ^54, React Native 0.81.4, React 19.1.0, TypeScript ~5.9.2 |
| Test     | PHPUnit (backend), Vitest ^3.2.4 e Playwright ^1.55.0 (frontend), Jest (mobile) |

## Struttura

```text
Backend/           API Laravel (moduli in Backend/Modules)
  docs/            documentazione backend, architettura, ambienti, rotte API
Frontend-nextjs/   web app Next.js
  docs/            documentazione frontend
Mobile/            app Expo / React Native
```

Documentazione dettagliata:

- [Backend](Backend/docs/README.md)
- [Architettura](Backend/docs/ARCHITECTURE.md)
- [Configurazione ambienti](Backend/docs/Configurazione_Ambienti.MD)
- [API](Backend/docs/API/README.md)
- [Frontend](Frontend-nextjs/docs/README.md)
- [Mobile](Mobile/README.md)

## Setup

Requisiti: PHP 8.2+, Composer, Node.js 20+ e npm, un database MySQL o PostgreSQL.

### Backend

```bash
cd Backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --port=8484
```

### Frontend

```bash
cd Frontend-nextjs
npm install
cp .env.example .env.local
npm run dev
```

L'app è disponibile su `http://localhost:3000`.

### Mobile

```bash
cd Mobile
npm install
cp .env.example .env
npx expo start
```

Per la configurazione delle variabili d'ambiente vedi [Configurazione ambienti](Backend/docs/Configurazione_Ambienti.MD).

## Test

```bash
# Backend
cd Backend && php artisan test

# Frontend
cd Frontend-nextjs
npm run typecheck
npm test          # unit test (Vitest)
npm run e2e       # test end-to-end (Playwright)

# Mobile
cd Mobile && npm test
```

## Licenza

Distribuito sotto licenza MIT. Vedi [LICENSE](LICENSE).

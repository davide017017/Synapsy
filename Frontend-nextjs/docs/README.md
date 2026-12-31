# Synapsy Finance - Frontend

Web app Next.js per la gestione finanziaria, collegata alle API Laravel del backend.

## Stack

- Next.js 15 con App Router, React 18, TypeScript
- Tailwind CSS, Framer Motion, Recharts
- NextAuth per l'autenticazione
- React Hook Form e Zod per i form
- Vitest e Playwright per i test

## Avvio rapido

```bash
cd Frontend-nextjs
npm install
cp .env.example .env.local
npm run dev
```

L'app è disponibile su `http://localhost:3000`. Le variabili d'ambiente e il deploy sono descritti in [Configurazione ambienti](../../Backend/docs/Configurazione_Ambienti.MD).

## Struttura

```text
app/
  (auth)/          login, reset password
  (protected)/     pagine riservate agli utenti autenticati
  api/auth/        route handler di NextAuth
  components/      componenti condivisi
context/           context React (utente, categorie, transazioni, ricorrenze, tema)
hooks/             hook personalizzati
lib/               client API, configurazione auth, utility
styles/            CSS globali e temi
tests/             test Playwright; tests/unit per i test Vitest
```

### Pagine

| Percorso | Contenuto principale |
| -------- | -------------------- |
| `/` | Home: carosello, riepiloghi di transazioni, ricorrenze, categorie e prossimi pagamenti |
| `/transazioni` | elenco delle transazioni, selezione multipla, dettaglio in modale |
| `/ricorrenti` | totali annui, grafico dei pagamenti, elenco per frequenza e prossimi pagamenti |
| `/categorie` | elenco delle categorie, creazione ed eliminazione |
| `/panoramica` | calendario dei movimenti |
| `/profilo` | dati utente, tema, avatar, eliminazione dell'account |
| `/login`, `/reset-password` | autenticazione |

La creazione di transazioni, ricorrenze e categorie avviene tramite modali, aperte dalla Home e dalle pagine dedicate.

## Autenticazione

- Il login usa il provider Credentials di NextAuth, che chiama `POST /api/v1/login` del backend.
- La sessione NextAuth usa la strategia JWT e conserva il token del backend.
- Il token non viene sostituito: `GET /api/v1/me` ne verifica la validità alla lettura della sessione (al massimo ogni 10 minuti) e dopo un 401 delle chiamate dati. Solo un 401 di `/me` porta al login.
- "Esci" revoca il token corrente con `POST /api/v1/logout`, poi chiude la sessione NextAuth.
- Le pagine sotto `(protected)` richiedono una sessione valida; senza sessione si viene reindirizzati a `/login`.
- Per l'utente demo i controlli di modifica (tema, avatar, eliminazione account) sono disabilitati.
- Pulsante e modale di registrazione compaiono solo con `NEXT_PUBLIC_REGISTRATION_ENABLED=true` (vedi `lib/featureFlags.ts`).

## Provider

| Provider | Dove montarlo | Scope |
| -------- | ------------- | ----- |
| `SessionProvider`, `UserProvider`, `ThemeContextProvider` | `app/providers.tsx` | app intera |
| `CategoriesProvider`, `RicorrenzeProvider`, `TransactionsProvider` | `app/(protected)/layout.tsx` | area protetta |

Ogni provider va montato una sola volta, così da evitare stati duplicati e fetch ripetuti. Per leggere le transazioni usare il context condiviso invece di fetch manuali:

```ts
import { useTransactions } from "@/context/TransactionsContext";
const { transactions, loading, error } = useTransactions();
```

## Temi

Sono disponibili i temi `light`, `dark`, `emerald` e `solarized`. Le palette sono definite in `styles/themes/*.css` come variabili CSS (`--c-bg`, `--c-text`, `--c-primary`, ...), importate da `styles/themes.css` e usate in `tailwind.config.ts`.

## Test

```bash
npm run typecheck        # controllo dei tipi
npm run lint             # ESLint
npm test                 # unit test (Vitest, tests/unit)
npm run e2e              # test end-to-end (Playwright)
npm run e2e:ui           # Playwright in modalità interattiva
```

Prima del primo run di Playwright installare i browser con `npx playwright install`.

| Test | Contenuto |
| ---- | --------- |
| `tests/avatar.spec.ts` | risoluzione dell'URL dell'avatar |
| `tests/navigation.spec.ts` | navigazione tra le pagine dalla sidebar, con sessione simulata |
| `tests/crud.spec.ts` | CRUD di categorie, movimenti, ricorrenze e profilo su un backend simulato in memoria |

I test Playwright simulano le API con `page.route(...)`, quindi non richiedono il backend avviato. La variabile `PW_DEBUG_CRUD=1` abilita log aggiuntivi in `crud.spec.ts`.

## Licenza

Distribuito sotto licenza MIT.

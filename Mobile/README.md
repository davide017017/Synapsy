# Synapsy Mobile

App Expo + React Native per Synapsy, in fase iniziale.

## Prerequisiti

- [Node.js 20+](https://nodejs.org/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- Android Studio con SDK ed emulatore
- Xcode (solo macOS, per le build iOS)

## Setup

```bash
cp .env.example .env
npm install
```

Nel file `.env`:

- `APP_ENV`: ambiente (`local`, `beta`, `prod`)
- `API_BASE_URL`: URL delle API, per esempio `http://localhost:8484/api/v1`
- `TOKEN_HEADER`: header del token, di default `Authorization`

Su un dispositivo fisico `localhost` non raggiunge il computer di sviluppo. In quel caso usare l'IP della rete locale, come descritto in [Configurazione ambienti](../Backend/docs/Configurazione_Ambienti.MD).

## Avvio

```bash
npx expo start
```

Scansionare il QR code oppure premere `a` per Android, `i` per iOS, `w` per il Web.

## Autenticazione

- Il login avviene tramite le API con token Bearer.
- Il token è salvato in SecureStore e inviato nell'header `Authorization`.
- Se l'API risponde 401, il token viene rimosso e l'utente torna al login.

## Struttura delle cartelle

- `src/navigation`: stack e bottom tab
- `src/screens`: schermate (Login, Home, Panoramica, Profilo, ...)
- `src/features`: logica per dominio (auth, categorie, transazioni, profilo)
- `src/context`: context React (Auth)
- `src/lib`: helper (API, env)
- `src/components`, `src/ui`: componenti riutilizzabili e stili
- `src/utils`: utility (storage, ...)
- `src/types`: definizioni TypeScript
- `src/theme`: token grafici

## Test

```bash
npm test         # Jest
npm run lint     # ESLint
```

## Build

Per le build native usare [EAS](https://docs.expo.dev/build/introduction/). Per l'esecuzione locale:

```bash
npm run android
npm run ios
```

## Limitazioni attuali

- Nessuna notifica push.
- Nessun refresh del token.
- Alcune liste e operazioni CRUD sono ancora segnaposto da collegare al backend.

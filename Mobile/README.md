# Synapsy Mobile

App Expo + React Native per Synapsy. È un **prototipo**: copre accesso, riepilogo, calendario mensile e gestione delle transazioni. Per tutte le funzioni c'è la [PWA](../Frontend-nextjs/docs/README.md).

## Prerequisiti

- [Node.js 22.13+](https://nodejs.org/)
- [Expo Go](https://expo.dev/go) sul telefono, con supporto per SDK 58
- Facoltativi, per emulatori e build native: Android Studio oppure Xcode (solo macOS)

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

Scansionare il QR code con il telefono oppure premere `a` per Android, `i` per iOS, `w` per il Web.

## Autenticazione

- Il login avviene tramite le API con token Bearer.
- Il token è salvato in AsyncStorage e inviato nell'header `Authorization`.
- All'avvio, se il token salvato non è più valido, viene rimosso e l'utente torna al login.

## Struttura delle cartelle

- `src/navigation`: stack e bottom tab
- `src/screens`: schermate (Login, Home, Panoramica, Profilo, ...)
- `src/features`: logica per dominio (auth, categorie, transazioni, profilo)
- `src/context`: context React (Auth, categorie, transazioni, modale transazione)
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
- Ricorrenze e categorie si gestiscono solo dalla PWA.
- Il profilo è di sola lettura: si modifica dalla PWA.
- Registrazione e recupero password non sono disponibili nell'app.

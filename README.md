# Kean Study Spaces 📚

A mobile-first Expo app for discovering, rating, and reviewing study spaces on
Kean University's campus — built with **Expo Router**, **expo-sqlite**, and a
fully local, offline-friendly data layer.

## Features

- **Browse study spaces** — a searchable catalog of Kean University locations
  (Green Lane campus buildings, classroom study spaces on floors 2–5), seeded
  from the Kean University catalog and campus building information.
- **Star ratings** — rate any space 1–5 stars.
- **Written reviews** — write reviews keyed to each study space, newest first.
- **Add new spaces** — contribute locations from the app.
- **Themes** — switch color palettes (including a "Kean blue with neutral grays"
  theme) from the Settings screen.
- **Offline-first** — everything persists locally via `expo-sqlite`; no backend
  required.

## Tech stack

| | |
|---|---|
| Framework | Expo SDK 58 · React 19.3 · React Native 0.88.1 |
| Navigation | [Expo Router](https://docs.expo.dev/router/introduction/) (`src/app/`) |
| Storage | `expo-sqlite` |
| Language | TypeScript |
| Linting | ESLint (`eslint-config-expo`) |

## Getting started

```bash
npm install          # install dependencies
npx expo start       # start the dev server
```

Then press `a` (Android), `i` (iOS), or `w` (web), or scan the QR code with
Expo Go.

### Other commands

```bash
npm run android      # expo start --android
npm run ios          # expo start --ios
npm run web          # expo start --web
npm run lint         # expo lint
npm run typecheck    # tsc --noEmit
npx expo-doctor      # diagnose dependency and config issues
```

> Always install packages with `npx expo install <package>` so versions stay
> compatible with SDK 58.

## Project structure

```
src/
├── app/                  # Expo Router screens (file-based routing)
│   ├── _layout.tsx       #   root navigator
│   ├── index.tsx         #   home — list of study spaces
│   ├── add.tsx           #   add a study space
│   ├── review.tsx        #   write a review
│   ├── settings.tsx      #   settings & theme picker
│   └── space/[id].tsx    #   study-space detail (dynamic route)
├── components/           # Stars, StarPicker, ReviewsSection
├── lib/db.ts             # expo-sqlite data layer
├── theme/                # ThemeProvider, palettes, tokens
└── types.ts              # shared TypeScript types
```

## AI-Process documentation

This repository documents its AI-assisted development workflow in
[`AI-Process/`](./AI-Process/):

- [`AI-Process/COMMANDS.md`](./AI-Process/COMMANDS.md) — all development,
  verification, and EAS build commands
- [`AI-Process/AI-SUGGESTIONS.md`](./AI-Process/AI-SUGGESTIONS.md) — AI
  suggestions and best practices followed while building the app
- [`AI-Process/PROCESS-LOG.md`](./AI-Process/PROCESS-LOG.md) — step-by-step
  development history

See [`AGENTS.md`](./AGENTS.md) for the AI agent working rules used in this
repo.

## Building with EAS

Cloud builds, submissions, and over-the-air updates — no local Xcode or Android
Studio required:

```bash
npx eas-cli@latest build                 # production build
npx eas-cli@latest build --profile development   # dev build
npx eas-cli@latest update                # OTA update
```

Docs: <https://docs.expo.dev/eas/index.md>

## License

See [LICENSE](./LICENSE).

# AI Suggestions & Best Practices — Kean Study Spaces

Guidance and suggestions followed while building the **Kean Study Spaces** Expo
app with AI assistance.

## General principles

- **Mobile-first patterns.** Prioritize mobile-first patterns, performance, and
  cross-platform compatibility (iOS, Android, web via `react-native-web`).
- **Verify before done.** Run lint and typecheck before declaring any task done:
  ```bash
  npx expo lint
  npx tsc --noEmit
  ```
- **Never trust remembered Expo APIs.** Expo ships breaking changes every SDK
  release — always check the versioned docs for SDK 58 and
  <https://docs.expo.dev/llms.txt> before using an Expo/EAS/React Native API.

## Architecture suggestions

- **Expo Router for all navigation.**
  - Routes live in `src/app/`; every file there is a screen.
  - `_layout.tsx` files define navigators.
  - Keep non-route code (components, hooks, utils) outside `src/app/`.
  - Use `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- **Separate concerns into folders:**
  - `src/components/` — reusable UI (`Stars`, `StarPicker`, `ReviewsSection`)
  - `src/lib/` — data layer (`db.ts` with expo-sqlite)
  - `src/theme/` — `ThemeProvider`, palettes, tokens
  - `src/types.ts` — shared TypeScript types
- **Use recommended Expo modules over third-party libraries** whenever an Expo
  module covers the need (e.g. `expo-sqlite` for local storage,
  `expo-constants`, `expo-linking`).

## Dependencies & tooling

- Install packages only with `npx expo install <package>` so versions resolve to
  SDK-58-compatible ones — never `npm add`, `yarn add`, etc.
- Keep dependencies healthy with `npx expo-doctor` and `npx expo install --fix`.
- Never hand-edit `ios/` or `android/` directories — configure native behavior in
  `app.json` and config plugins (Continuous Native Generation).
- In Expo Go, only bundled native modules work; anything with native code
  requires a development build (`npx expo run:ios|android` or
  `eas build --profile development`).

## Feature-level suggestions applied

- **Local-first data:** store study spaces, ratings, and reviews in
  `expo-sqlite` (`src/lib/db.ts`) so the app works offline with no backend.
- **Seed relevant content:** the catalog is seeded with Kean University study
  spaces (Green Lane campus buildings, classroom study spaces on floors 2–5),
  based on the Kean University catalog and campus building information.
- **Reviews keyed to a space:** written reviews are stored per study-space id,
  newest first, alongside 1–5 star ratings (`StarPicker`, `ReviewsSection`).
- **Theming:** a `ThemeProvider` with named palettes (including a "Kean blue
  with neutral grays" palette) keeps the UI consistent and customizable from the
  Settings screen.
- **Accessibility:** interactive elements carry `accessibilityLabel` attributes
  (e.g. "Add a study space", "Write a review for this study space").
- **Error states:** forms and detail screens handle missing/invalid records
  gracefully ("This study space could not be found.").

## Suggested workflow

1. `npx expo start` — develop in Expo Go or a dev build.
2. Make changes following the Expo Router structure above.
3. `npx expo lint && npx tsc --noEmit` — verify.
4. `npx expo-doctor` — periodically check dependency health.
5. Commit with a clear message; push to GitHub when ready.

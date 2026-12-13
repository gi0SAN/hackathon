# Commands Reference — Kean Study Spaces (Expo)

All commands used to develop, verify, and ship the **Kean Study Spaces** Expo app.

> **Note:** Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).
> This repository uses npm, so `npx` is correct here.

## Everyday development

```bash
npx expo start              # start the dev server
npx expo start --android    # start and open on Android
npx expo start --ios        # start and open on iOS
npx expo start --web        # start and open on web
```

npm scripts (from `package.json`):

```bash
npm run start       # expo start
npm run android     # expo start --android
npm run ios         # expo start --ios
npm run web         # expo start --web
npm run lint        # expo lint
npm run typecheck   # tsc --noEmit
```

## Quality gates (run before declaring any task done)

```bash
npx expo lint        # lint
npx tsc --noEmit     # typecheck
npx expo-doctor      # diagnose dependency and config issues
```

## Adding and fixing dependencies

```bash
npx expo install <package>   # ALWAYS use instead of npm/yarn/pnpm/bun add —
                             # resolves SDK-compatible versions
npx expo install --fix       # fix incompatible package versions
```

This app is on **Expo SDK 58** (`expo ~58.1.0`, React 19.3, React Native 0.88.1).

## Expo has changed — do not trust training data

Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
   (for this repo: `https://docs.expo.dev/versions/v58.0.0/`)
3. For anything else, fetch <https://docs.expo.dev/llms.txt> — an index of all Expo
   docs with corrections to common LLM misconceptions. Follow its links to the
   specific page you need; never answer from memory.

## Navigation & routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file
  there is a screen, `_layout.tsx` files define navigators. Keep non-route code
  (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: <https://docs.expo.dev/router/introduction.md>

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`)
and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio
required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or
`npx eas-cli@latest <command>` otherwise.

Docs: <https://docs.expo.dev/eas/index.md>

```bash
npx eas-cli@latest build               # cloud build
npx eas-cli@latest build --profile development   # dev build
npx eas-cli@latest submit             # store submission
npx eas-cli@latest update             # over-the-air update
```

## Rules

- If `ios/` and `android/` directories do not exist, they are generated
  (Continuous Native Generation). **Never create or edit them by hand** — configure
  native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with
  native code, the app needs a development build: `npx expo run:ios|android`
  locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries. Docs:
  <https://docs.expo.dev/versions/latest/index.md>

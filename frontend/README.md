# Sauna-Ukko development guide

This directory contains the React application, TypeScript simulation, tests and npm lockfile. See the [project README](../README.md) for gameplay and cloning instructions.

## Local setup

Run all commands on this page from `frontend/`. Use **Node.js 24** and npm to run the application and tests together. The locked Vite version accepts Node.js `^20.19.0 || >=22.12.0`. The tests import TypeScript files directly, so Node.js 24 is the recommended setup for the full workflow.

```sh
npm ci
npm run dev
```

`npm ci` installs the versions in [package-lock.json](package-lock.json). Vite prints the local URL, normally `http://localhost:5173`. It can choose another port if that one is busy.

## Verify a change

| Command | What it checks |
| --- | --- |
| `node --test tests/*.test.mjs` | Runs the [regression tests](tests/) with Node’s built-in test runner. |
| `npm run lint` | Runs ESLint using [eslint.config.js](eslint.config.js). |
| `npx tsc -b --noEmit` | Checks the application and Vite configuration through the [TypeScript project references](tsconfig.json). |
| `npm run build` | Creates the production bundle in `dist/`. |

Vite transpiles TypeScript during the build. Run the type checker separately to catch type errors. The current codebase has outstanding ESLint and TypeScript errors. When working on a change, compare diagnostics with the starting revision to identify new issues.

For a focused test, run a single file such as `node --test tests/loyly.test.mjs`. For a worked example of a death reward, run `node src/engine/sisuCalculator.test.ts`. That [calculator](src/engine/sisuCalculator.test.ts) prints the result for its `TEST_CONFIG` values.

## Preview a production build

```sh
npm run build
npm run preview
```

Open the URL Vite prints, normally `http://localhost:4173`. Preview serves the last build, so rebuild after editing source files. For Cloudflare Pages, the build command is `npm run build` from `frontend/` and the output directory relative to that folder is `dist/`.

## Where to make changes

| Area | Start here |
| --- | --- |
| Layout and input | [App.tsx](src/App.tsx) arranges the panels, handles worker drops and schedules the one-second game tick. [Components](src/components/) render the village and controls. |
| State and saves | [useGameStore.ts](src/store/useGameStore.ts) defines Zustand actions, persistence and save loading. See [state management](../docs/technical/state-management.md). |
| Simulation | [tickEngine.ts](src/engine/tickEngine.ts) advances the village. [calculations.ts](src/engine/calculations.ts) contains the production and reward calculations. |
| Worker generation | [ukkoGenerator.ts](src/engine/ukkoGenerator.ts) rolls draft candidates. [heirGenerator.ts](src/engine/heirGenerator.ts) handles inheritance. |
| Types and balance | [game.ts](src/types/game.ts) defines worker and building types. [saunaBlueprints.ts](src/types/saunaBlueprints.ts) defines building stats. [Game constants](src/constants/game.ts) include grid sizes and draft prices. |
| Worker movement | [manualMovement.ts](src/engine/manualMovement.ts) checks movement restrictions. The [drag-and-drop guide](../docs/technical/dnd-architecture.md) covers drop targets and assignment updates. |

## Testing with saves

Saves use the browser’s local storage key `sauna-ukko-storage`. Storage is scoped to the page origin, so the development and preview servers normally have separate villages. Use a separate browser profile for a fresh village if you want to preserve an existing one. **Settings → Hard Reset** clears the current origin’s game save and reloads the page.

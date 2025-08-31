# Repository Guidelines

This repository contains a Vite + React + TypeScript app in `got-vocab-trainer/`. Run all commands from that directory unless noted.

## Project Structure & Module Organization
- `got-vocab-trainer/src/`: application code.
  - `components/`: reusable UI (PascalCase files).
  - `features/`: domain features (`about/`, `manage/`, `study/`, etc.).
  - `lib/`: core logic with `__tests__/` for unit tests.
  - `hooks/`, `contexts/`, `types/`, `test/` (setup).
- `public/`: static assets served by Vite.
- `docs/`: project documentation.
- Path alias: `@` -> `src` (see `vite.config.ts`).

## Build, Test, and Development Commands
From `got-vocab-trainer/`:
- `npm i`: install dependencies.
- `npm run dev`: start Vite dev server.
- `npm run build`: type-check (`tsc -b`) and build to `dist/`.
- `npm run preview`: serve the production build locally.
- `npm run lint`: run ESLint on the project.
- `npm run test`: Vitest in watch mode (jsdom).
- `npm run test:run`: Vitest CI mode. `npm run test:ui`: Vitest UI.

## Coding Style & Naming Conventions
- Language: TypeScript, ES modules.
- Linting: ESLint (configs: JS, TS, React Hooks, React Refresh). No Prettier; follow ESLint and typical 2‑space indentation.
- Naming: components PascalCase, hooks `useThing`, utilities camelCase. Tests `*.test.ts(x)`.
- Imports: prefer alias `@/path` over relative deep paths.

## Testing Guidelines
- Framework: Vitest + React Testing Library + jsdom; setup in `src/test/setup.ts` (mocks `speechSynthesis`, `localStorage`).
- Location: place unit tests under `__tests__/` or adjacent to the module.
- Conventions: one behavior per test, minimal mocking, prefer pure functions in `src/lib` with table‑driven tests.
- Coverage: no hard threshold; add/extend tests when changing logic or fixing bugs.

## Commit & Pull Request Guidelines
- History is minimal; use Conventional Commits: `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`.
- PRs: include a clear description, linked issues, screenshots for UI changes, and steps to verify. Keep diffs focused; run `npm run lint` and `npm run test` before opening.

## Security & Config Tips
- Do not commit secrets. If needed, use Vite env vars prefixed with `VITE_` in `.env.local` (git‑ignored).
- Browser APIs are used; keep test mocks in `src/test/setup.ts` and avoid side effects in modules.


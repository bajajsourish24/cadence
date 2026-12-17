# Contributing to Cadence

Thanks for helping make Cadence better. Small, focused pull requests are the easiest to review.

## Getting started

```bash
git clone https://github.com/bajajsourish24/cadence.git
cd cadence
npm install
npm run dev
```

## Before you open a pull request

```bash
npm run lint          # ESLint, zero warnings allowed
npm run format:check  # Prettier
npm run test          # Vitest (runs in Asia/Kolkata to catch date bugs)
npm run build         # Type-check and production build
```

CI runs the same checks on every pull request.

## Ground rules

- **Dates are local date keys.** Never derive a date key with `toISOString()`. Use the helpers in `src/lib/dates.ts`.
- **Metrics stay pure.** Anything that computes a score belongs in `src/lib/metrics.ts` or `src/lib/series.ts`, takes `today` as an argument, and has unit tests.
- **No `any`.** TypeScript runs in strict mode and ESLint rejects explicit `any`.
- **Keep files small.** Aim for under ~250 lines; split components when they grow.
- **Design tokens only.** Use the Tailwind colors backed by CSS variables (`bg-surface`, `text-muted`, …), never hard-coded hex values in components.
- **Accessibility is not optional.** Every input has a label, every icon button has an `aria-label`, and charts include a hidden data table.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.

## Changing the persisted data shape

Bump `SCHEMA_VERSION` in `src/store/migrations.ts`, add a migration step, and add a test in `tests/store.test.ts`.

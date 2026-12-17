<div align="center">

<img src="public/favicon.svg" width="80" height="80" alt="Cadence logo" />

# Cadence

### Turn your hours into progress you can see.

A daily discipline tracker for students and young builders. Log your study and build time in seconds, earn XP for showing up, and get **honest** daily, weekly and monthly efficiency scores.

<a href="https://dulcet-axolotl-1f915d.netlify.app"><img src="https://img.shields.io/badge/%E2%96%B6%20Try%20it%20live-6366F1?style=for-the-badge" alt="Try it live" /></a>

[How scores work](#how-efficiency-is-calculated) &nbsp;·&nbsp; [Features](#features) &nbsp;·&nbsp; [Run locally](#local-setup) &nbsp;·&nbsp; [Security](#privacy-and-security)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white&labelColor=0A0B0F)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white&labelColor=0A0B0F)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white&labelColor=0A0B0F)
![Supabase](https://img.shields.io/badge/Supabase-RLS-3ECF8E?logo=supabase&logoColor=white&labelColor=0A0B0F)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss&logoColor=white&labelColor=0A0B0F)
![Vitest](https://img.shields.io/badge/tests-80%20passing-6E9F18?logo=vitest&logoColor=white&labelColor=0A0B0F)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?labelColor=0A0B0F)
![License: MIT](https://img.shields.io/badge/license-MIT-6366F1?labelColor=0A0B0F)

<br />

<img src="docs/screenshots/today.png" alt="Cadence Today view: orbit rings, charge pads for DSA, AI, Side Hustle, M Business and Content Creation, and KPI row" width="100%" />

</div>

## Why Cadence

Most habit trackers reward ticking boxes. Cadence measures **time against a target**, and it is deliberately honest about it:

- A scheduled day with nothing logged counts as **zero**.
- Efficiency is **capped per day**, so one 8-hour binge cannot hide four skipped days.
- Future days never count, and rest days never break a streak.

And because discipline is easier when it feels good, every minute you log turns into XP, ranks, badges and daily quests.

New accounts start with five focus areas you can rename, recolor or replace any time:

| Area                 | Daily target |
| -------------------- | ------------ |
| **DSA**              | 3h           |
| **AI**               | 2h           |
| **Side Hustle**      | 1h           |
| **M Business**       | 1h           |
| **Content Creation** | 1h           |

## Features

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/quick-log.png" alt="Ctrl+K quick log" /></td>
    <td width="50%"><img src="docs/screenshots/progress.png" alt="Progress page with XP, ranks and quests" /></td>
  </tr>
  <tr>
    <td><b>Log in two keystrokes.</b> Press <kbd>Ctrl</kbd> <kbd>K</kbd> and type <code>45m dsa</code> or <code>ai 1h30m</code>. Or tap a charge pad for +15m, and hold it to charge more.</td>
    <td><b>Progress that pulls you back.</b> XP for every minute, levels and nine ranks from Rookie to Legend, 17 badges, three fresh quests a day and a 30-day XP chart.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/focus.png" alt="Focus timer" /></td>
    <td><img src="docs/screenshots/insights.png" alt="Insights monthly report" /></td>
  </tr>
  <tr>
    <td><b>Focus mode.</b> Pick an area, start the clock, and the time is logged for you when the session ends.</td>
    <td><b>Insights.</b> A monthly report with per-area efficiency, consistency, streaks, five charts and auto-written highlights. Export to PNG or print.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/calendar.png" alt="Calendar heatmap" /></td>
    <td><img src="docs/screenshots/welcome.png" alt="Welcome page" /></td>
  </tr>
  <tr>
    <td><b>Calendar.</b> Every day shaded by efficiency, per-area bars in each cell, a year heatmap, and a side sheet to fix any past day.</td>
    <td><b>Speaks for itself.</b> A landing page that explains why Cadence exists, and a short cinematic intro once a day.</td>
  </tr>
</table>

<table>
  <tr>
    <td width="30%"><img src="docs/screenshots/mobile.png" alt="Cadence on a phone" /></td>
    <td width="70%"><img src="docs/screenshots/today-light.png" alt="Light theme" /></td>
  </tr>
</table>

**Everything else**

- **Accounts and sync:** sign up with your name, email and password, and your data follows you across devices. Or keep going as a guest with everything in your browser.
- **A living sky:** the background follows the time of day and brightens as your day's efficiency climbs.
- **Categories:** add, edit, drag to reorder, archive and delete. Pick a color, an icon, a daily target and the weekdays it counts. **Target history** means changing a target never rewrites past months.
- **Settings:** dark, light or system theme, week start, tracking start date, JSON backup and **validated import with preview**, CSV export, demo data, and a typed-confirmation reset.
- **Polish:** installable PWA with an offline shell, keyboard shortcuts, full keyboard navigation, screen-reader tables for every chart, `prefers-reduced-motion` support, and layouts from 360px phones to wide desktops.

## How efficiency is calculated

All of the math lives in [`src/lib/metrics.ts`](src/lib/metrics.ts) as pure, unit-tested functions.

For a category `c` over a period (a month, a week, or any range):

| Term                     | Definition                                                                                                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scheduled days** `S_c` | Dates in the period that are ≤ today, ≥ the tracking start date, ≥ the category's creation date, before it was archived, on one of its active weekdays, with a target above zero. |
| **Target** `T_c,d`       | The daily target **in effect on date `d`** (from the target history).                                                                                                             |
| **Actual** `a_d`         | Minutes logged on date `d`. A scheduled day with no log is `0`.                                                                                                                   |

| Metric                    | Formula                                       | In plain English                                                    |
| ------------------------- | --------------------------------------------- | ------------------------------------------------------------------- |
| **Efficiency** (headline) | `Σ min(a_d, T_c,d) / Σ T_c,d × 100`           | Time counts only up to each day's target.                           |
| **Volume**                | `Σ a_d / Σ T_c,d × 100`                       | Uncapped; can exceed 100%.                                          |
| **Consistency**           | days with `a_d ≥ T_c,d` ÷ `S_c` days          | How often you hit the full target.                                  |
| **Showed up**             | days with `a_d > 0` ÷ `S_c` days              | How often you did anything at all.                                  |
| **Avg per day**           | total ÷ `S_c` days                            | Missed days pull it down.                                           |
| **Avg per active day**    | `total / days with a_d > 0`                   | How long your sessions are.                                         |
| **Streaks**               | Consecutive scheduled days with `a_d ≥ T_c,d` | Rest days are skipped; an unfinished _today_ never breaks a streak. |

Across all categories:

- **Daily efficiency** (calendar shading) = `Σ_c min(a, T_c) / Σ_c T_c`, over categories scheduled that day.
- **Discipline Score** (0–100) = `0.7 × target-weighted Efficiency + 0.3 × average Consistency`. Target-weighting means a 3-hour area matters three times as much as a 1-hour one.
- **Grade**: A+ ≥ 95, A ≥ 85, B ≥ 70, C ≥ 55, D ≥ 40, otherwise F.
- **Month-over-month deltas**: for the current month, Cadence compares with the _same days_ of last month so mid-month numbers are fair.

Edge cases: zero scheduled days shows “—” (never `NaN` or `Infinity`), a target of 0 tracks time without scoring it, and archived categories keep their history.

### Dates are local, always

Every day is stored as a local `YYYY-MM-DD` key built with `date-fns` `format()`. Cadence never derives a date from `toISOString()`, which would shift a 00:30 IST log onto the previous day. The test suite runs in `Asia/Kolkata` and includes that exact case.

## Keyboard shortcuts

| Key             | Action                                     |
| --------------- | ------------------------------------------ |
| `Ctrl` `K`      | Quick log ("45m dsa")                      |
| `T` / `C` / `I` | Today / Calendar / Insights                |
| `N`             | Log time for today                         |
| `←` `→`         | Previous / next month (Calendar, Insights) |
| `?`             | Show all shortcuts                         |
| `Esc`           | Close a sheet or dialog                    |

## Tech stack

Vite · React 18 · TypeScript (strict) · Supabase (Postgres + Auth, Row Level Security) · Tailwind CSS with CSS-variable design tokens · Zustand (`persist` to `localStorage`, with schema migrations) · date-fns · Recharts · Framer Motion · lucide-react · zod · React Router (HashRouter) · vite-plugin-pwa · Vitest + React Testing Library · ESLint + Prettier. Fonts: Inter and JetBrains Mono, self-hosted via `@fontsource`.

```
src/
  app/          router, layout, theme, shortcuts
  pages/        Today, Focus, Calendar, Insights, Progress, Categories, Settings, Account, Welcome
  components/   ui/, charts/, calendar/, insights/, log/, today/, orbit/, fx/, auth/, settings/
  store/        zustand store, migrations, validation, cloud sync (cloud.ts)
  lib/          metrics, game (XP, badges, quests), dates, export, cloud/ (client, merge)
  styles/       tokens.css, globals.css
supabase/       database schema (migrations/) and Row Level Security tests (tests/)
tests/          unit tests for dates, metrics, series, store; component tests for the app
```

## Local setup

Requires Node 20 or newer.

```bash
git clone https://github.com/bajajsourish24/cadence.git
cd cadence
npm install
cp .env.example .env.local   # optional: add your Supabase URL + publishable key
npm run dev        # http://localhost:5173
```

Without a `.env.local`, Cadence runs in local-only mode (no accounts; data stays in the browser).

| Script            | What it does                      |
| ----------------- | --------------------------------- |
| `npm run dev`     | Start the dev server              |
| `npm run test`    | Run the test suite (in IST)       |
| `npm run lint`    | ESLint with zero warnings allowed |
| `npm run build`   | Type-check and build to `dist/`   |
| `npm run preview` | Serve the production build        |

Want to look around first? Open **Settings → Load demo data** for a realistic 60-day sample. “Clear demo data” restores whatever you had before.

## Accounts and sync (Supabase)

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). It creates the `profiles` and `user_data` tables with Row Level Security, so each user can only read and write their own rows.
3. Copy the **Project URL** and **publishable key** from **Connect** into `.env.local` (and into the GitHub repository variables below for deploys). Never use the secret / service-role key in the app.
4. In **Authentication → URL Configuration**, set **Site URL** to your deployed address and add `http://localhost:5173` to the redirect URLs.

How sync works: each user has one JSON document, saved with optimistic locking (a revision number). If two devices edit at once, Cadence merges them: per day, the most recent edit wins; categories are combined. Data from the cloud is validated with the same schema as backup files before it is used. Signing out clears the device, so shared computers never mix two people's data.

## Deploy to GitHub Pages

1. Push this repository to GitHub (the default branch must be `main`).
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
   For accounts, also add two repository **variables** under **Settings → Secrets and variables → Actions → Variables**: `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.
3. Push to `main`. The [`deploy`](.github/workflows/deploy.yml) workflow lints, tests, builds with the correct base path (`/<repo-name>/`) and publishes to `https://<username>.github.io/<repo-name>/`.

The [`CI`](.github/workflows/ci.yml) workflow runs lint, format check, tests and build on every pull request. Cadence uses hash-based routing, so deep links like `/#/insights` work on Pages without any server configuration.

## Privacy and security

- **Guest mode:** data never leaves your browser.
- **With an account:** data is stored in your Supabase project, protected by Row Level Security: the database itself refuses any request for another user's rows. No analytics, no trackers, no third-party scripts.
- A strict Content-Security-Policy blocks inline and third-party scripts; the app can only talk to itself and your Supabase project.
- Every backup file, stored state and cloud download is validated against a bounded schema before use.
- Export a JSON backup any time from **Settings**; delete your account and all its data from **Account**.

## Roadmap

- Daily reminders and an end-of-day review nudge
- Weekly report view and custom date ranges
- Goals per month, not just per day

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first: it covers the setup, the checks CI runs, and the rules for dates and metrics.

## License

[MIT](LICENSE)

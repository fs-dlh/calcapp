# CalcApp

CalcApp is a **personal budget tracker**: you record an expense (amount, category,
date and an optional classification), see your expenses listed newest-first with the
total for the current month, and delete an expense. It is also the running example of
the AI4SE course ("AI for Software Engineering"), where it is built step by step.

All data stays in your browser (`localStorage`): there is no account, no server and
no network call.

## What CalcApp does (v0.3)

- **Two pages with navigation** — a *Dashboard* (`/`) and an *Add Expense* page
  (`/add`); both offer links to each other.
- **Add an expense** — amount, category, date, and a **classification**: once-off, daily, weekly,
  monthly, quarterly or yearly, defaulting to once-off. Classification is a label only: CalcApp does
  not create future expenses.
- **Validation** — the amount must be a positive number, the category one of the fixed list, the
  date a **real calendar date** in `YYYY-MM-DD` (`2026-02-30` and `10/11/2026` are refused), and a
  classification, when present, one of the six. The first offending field gets a message, is marked
  `aria-invalid`, and receives focus.
- **Dashboard list** — every countable expense, newest first, showing
  `amount — category — date — classification`; the month total sums the current calendar month only,
  printed as `42.50 €`.
- **Empty state** — with nothing stored the page reads "No expenses yet" and the total is `0.00 €`.
- **Delete** — removes one row, by position, after a `window.confirm` confirmation; cancelling
  changes nothing. Two rows sharing an id delete one at a time.
- **Storage failures are reported, not hidden** — if the store cannot be read (blocked, or content
  that will not parse), the dashboard says so and shows **no total**, because `0.00 €` would still be
  the claim "you have no expenses". If a write is refused, the expense is kept for the session,
  marked "Not saved", and offers **Save** or **Delete**. If a delete is refused, the row stays and the
  app says so.
- **Rows the app cannot render are preserved and reported** — never dropped, never rewritten. The
  dashboard says how many could not be shown and that they are still stored.
- **An error page** for unknown paths and for a screen that throws, with a link back to the dashboard.
- **Persistence** — expenses live in `localStorage` under `calcapp.expenses`. A missing key reads as
  an empty list; unreadable content is reported (it is *not* an empty list); a row the app cannot
  render is kept in storage untouched.

There is no description field, no editing of a saved expense and no styling beyond a minimal layout.

## What changed since v0.1

| Version | Change |
|---|---|
| v0.2 | Storage failures survive and are reported; ids work without `crypto.randomUUID`; expenses carry a classification; three quality gates enforce coverage, payload and runtime advisories; the repository moved to the learner's own GitHub |
| v0.2.1 | The date must be a real calendar date (write path); a carried expense can be saved with one action |
| v0.3 | The **read** path applies the same date rule, so a stored row the app cannot count is reported instead of silently missing from the total; the CI actions are pinned to commit SHAs |

## Tech stack (pinned — do not upgrade without asking)

| Layer | Choice |
|---|---|
| UI | React 19 |
| Routing | React Router 7 (`createBrowserRouter`) |
| Language | TypeScript 5.9 (strict) |
| Build / dev server | Vite 7 |
| Tests | Vitest 4 + Testing Library + jsdom |
| Lint | ESLint 9 (flat config) |

Node.js 20.19+ (see `engines` in `package.json`) and npm are required.
Dependencies are locked in `package-lock.json`, so install with `npm ci`.

## Install and run

```sh
npm ci          # install the exact locked versions
npm run dev     # start the dev server, open the printed URL
```

`npm run dev` prints the local URL to open (Vite's default is
<http://localhost:5173>).

To run the production build instead:

```sh
npm run build   # type-check + bundle to dist/
npm start       # serve dist/ on $PORT (default 3000)
```

## Scripts

All scripts are defined in `package.json`:

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | `tsc -b` → `vite build` → the payload gate; output in `dist/` |
| `npm start` | serve the built `dist/` via `vite preview` on `$PORT` (default 3000) |
| `npm run preview` | serve the built `dist/` (Vite preview defaults) |
| `npm test` | Vitest in watch mode (`q` to quit) |
| `npm run test:run` | Vitest once (used in the Docker build; CI runs the coverage gate below) |
| `npm run test:coverage` | Vitest once with coverage; **fails** if any `src/` file is below 100 % lines |
| `npm run audit:runtime` | runtime-advisory gate: fails on a high/critical advisory in the production tree only |
| `npm run lint` | ESLint over the whole repository, including `scripts/` |

### Quality gates

Three of those scripts are gates, not reports — they fail the build or the CI run:

1. **Coverage**, per file, lines at 100 % (`vite.config.ts`). A module no test imports appears at 0 %
   and fails the run rather than being invisible.
2. **Payload** — the summed gzip size of every emitted `.js` must stay under 150,000 bytes
   (`BUNDLE_BUDGET` overrides it for the red-path demonstration).
3. **Runtime advisories** — high or critical in the production dependency tree only; an unreachable
   registry is a warning, not a finding.

CI runs all three on every push and pull request, plus a weekly scheduled run so a newly published
advisory is seen in a quiet repository.

## Project structure

```
src/
  main.tsx        entry point: mounts <App /> in StrictMode, imports App.css
  App.tsx         routes (exported for tests), the layout with navigation, and the error page
  pages/
    Home.tsx      "/"   dashboard: three read states, month total, list, delete, retry
    AddExpense.tsx "/add" add page: builds the expense id, saves, carries a refused save home
  ExpenseForm.tsx form: amount / category / date / classification, validation, onAdd callback
  expense.ts      CATEGORIES, CLASSIFICATIONS, the expense types, validateExpense,
                  classificationLabel and isCalendarDate
  money.ts        formatAmount and monthTotal
  storage.ts      stored-row types, STORAGE_KEY, Result types, saveExpenses / loadExpenses, makeId
  pending.ts      the unsaved-expense carrier: remembers what a refused write could not store
  App.css         minimal layout styles
scripts/
  check-bundle-size.mjs  the payload gate, chained into `npm run build`
  audit-runtime.mjs      the runtime-advisory gate
tests/
  setup.ts        jest-dom matchers; afterEach clears localStorage, the carrier and mocks
  *.test.ts(x)    tests mirroring src/: expense, money, storage, ExpenseForm, App, AddExpense,
                  Home, classification, id, pending, policy (static rules), gates (the scripts)
docs/
  plan.md         plan of CalcApp v0.1 (tasks T1–T8 and their acceptance criteria)
  sprints/        one directory per sprint: requirements, design, test strategy, review,
                  campaigns, release notes, plan summary, compound
  learning/       the learner's notes
docker/
  nginx.conf.template  nginx config used by the container image
Dockerfile        multi-stage image: Node 22 tests + builds, nginx serves dist/
```

Tests live next to the code they cover by name but in their own `tests/` directory; tests that
render pages mount the exported `routes` from `src/App.tsx` in a `createMemoryRouter`.

## Container

```sh
docker build -t calcapp .
docker run --rm -p 3000:3000 calcapp    # http://localhost:3000
```

The image is multi-stage: a Node 22 stage installs the locked dependencies, runs
`npm run test:run` and `npm run build`; an nginx stage serves `dist/` and falls
back to `index.html` for unknown paths so client-side routing works. It listens on
`$PORT` (default **3000**) and has a health check on `GET /`.

## Conventions

See [AGENTS.md](AGENTS.md): TDD, one branch per task, never commit to `main`
directly, never commit secrets.
## Why

Data stays in localStorage on purpose: the app is single-user and offline, with no backend until the
plan needs one. Stored data is **tolerated, not trusted**: the reader accepts rows it can render and
preserves the ones it cannot, because a row it does not understand is still somebody's expense. It is
reported rather than dropped — the one thing the app must never do is stay silent about data it holds.

The delete confirmation is a deliberate trade-off: one more click against losing data on a misclick.

## Tests and evidence

143 tests at v0.3, 100 % statements, branches, lines and functions, with per-file line coverage
gated — the authoritative count is in every CI log, so this sentence cannot quietly drift. Each
sprint's requirements, design, review findings, test campaigns and release notes live under
`docs/sprints/`. The decision log is `.gse/decisions.md` — every non-obvious choice records the
alternatives it rejected.

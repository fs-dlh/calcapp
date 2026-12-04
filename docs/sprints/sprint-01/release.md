---
gse:
  type: release
  sprint: 1
  branch: main
  traces:
    implements: [TASK-001, TASK-003, TASK-004, TASK-009, TASK-013, TASK-014]
  status: approved
  version: "0.2.0"
  tag: "v0.2"
  commit: "HEAD-at-tag"
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Release Notes — 0.2.0

## Overview

Sprint 1 makes saving and reading an expense trustworthy, and puts the repository on the learner's
own GitHub. Three ways an expense could silently vanish are closed — a padded date, a refused write,
a missing id generator — the app now says what it could not read instead of claiming an empty store,
expenses can be classified once-off or regular, and three quality gates fail the build rather than
printing a number.

## What's New

### Features

- **Expense classification** — once-off, daily, weekly, monthly, quarterly or yearly; the form
  defaults to once-off and each row shows its classification in words. Labelling only: CalcApp does
  not create future expenses (TASK-013, REQ-006).
- **The repository on your own GitHub** — `main` follows `fs-dlh/calcapp`; the course starter stays
  untouched as `origin` (TASK-009, REQ-005).

### Improvements

- **Three quality gates, enforced** — per-file line coverage at 100 %, a 150 kB gzip payload budget,
  and a runtime-advisory check that blocks high/critical in the production tree only. Each was made
  to fail on purpose before being called done (TASK-014, REQ-104).

### Bug Fixes

- **A padded date is stored trimmed** — the validator checked the trimmed value and returned the raw
  one, so `" 2026-11-10 "` was stored and then excluded from the month total (TASK-001, REQ-001).
- **A storage failure no longer loses the expense** — a blocked read reports what could not be read
  and claims nothing; a refused write keeps the expense in session state, marked "Not saved", and
  never overwrites data it could not read; a refused delete keeps the row and says so
  (TASK-003, REQ-002, REQ-003, REQ-103).
- **Ids work without `crypto.randomUUID`** — generated with `getRandomValues` or a clock plus a
  sequence, always checked against the ids already stored, so a non-secure context no longer throws
  and a reload cannot produce a duplicate (TASK-004, REQ-004).

## Breaking Changes

None for a user of the app. Internally, both storage functions now return a discriminated `Result`
instead of returning an array or throwing; the persisted data format is unchanged and rows written
by earlier builds stay readable (REQ-006 AC4).

| Change | Migration Steps |
|---|---|
| `loadExpenses()` / `saveExpenses()` return `Result` | None — internal contract; the stored JSON is unchanged |

## Quality Summary

| Metric | Value |
|---|---|
| Test coverage | 100 % statements / branches / lines / functions (per-file line gate) |
| Tests passed | 120 / 120 across 12 files |
| Review findings open | 3 (2 fixed by decision at delivery, 1 outstanding — see Known Issues) |
| Health score | 9.1 / 10 (requirements 10 · test pass 10 · traceability 10 · budget 10 · review 8.8 · git 9 · design debt 8 · AI integrity 7) |
| Security findings | 0 exploitable in `src/`; 2 MEDIUM control-integrity issues in the gates, both fixed |

## Known Issues

| Issue | Severity | Workaround |
|---|---|---|
| A carried (unsaved) expense cannot be retried — it can be read and discarded, but not saved again once storage recovers (RVW-339) | Medium | Retype the expense after the cause is cleared |
| The two GitHub Actions are pinned to major tags, not commit SHAs (RVW-336, second half) | Low | Dependabot or a manual pin; `permissions: contents: read` is already set |
| A newly published advisory reddens the next push by design (REQ-104 AC4) | Low | The weekly scheduled run surfaces it before a feature push does |
| M-04 — the real-browser blocked-storage check — has not been run | Medium | 3 minutes: DevTools → Application → Storage blocked, add an expense, confirm the warning and that a reload removes it |

## Dependencies

| Dependency | Version | Change |
|---|---|---|
| react / react-dom | ^19.2.0 | none |
| react-router | ^7.13.1 | none |
| vitest / @vitest/coverage-v8 | ^4.0.18 | none |
| No new runtime or dev dependency was added this sprint | — | the gates use Node's own `zlib` and `child_process` |

## Installation / Upgrade

```bash
npm ci
npm run dev        # develop
npm run test:run   # 120 tests
npm run build      # type-check + bundle + payload gate
```

## Contributors

- Faruk — product decisions, requirements amendments, every Gate decision this sprint
- AI agent (GSE-One) — analysis, specification, implementation, tests

## Sprint History

| Sprint | Goal | Items Completed |
|---|---|---|
| 1 | v0.2 — make saving and reading an expense trustworthy, and get the work onto your own GitHub | 6 of 6 tasks · 10 of 10 points |

## Notes

The most useful thing this sprint produced is not a feature but a habit: the independent review
found eight HIGH findings in work the agent had already called green — including two paths that
could destroy a stored expense, and three tests that could not fail. They are fixed with tests that
now fail without the fix. The three open items above are recorded rather than smoothed over.

## Patch releases

### v0.2.1 — 2026-12-04

Two findings closed after v0.2.0, both through the quick path on a frozen sprint (each ≤ 1 point,
neither security-sensitive; recorded as TASK-002 and TASK-015, `origin: ad-hoc`):

- **RVW-4 — the date must be a real calendar date.** `validateExpense` accepted any non-empty string,
  so `10/11/2026` or `2026-02-30` was stored, rendered, and silently excluded from the month total by
  `date.slice(0, 7)`. It now parses and compares the value back, refusing impossible dates with
  *"Date must be a real date (YYYY-MM-DD)"*. Red step: five inputs accepted; green: 126/126.
  **Boundary:** this guards the write path. A row already stored with a non-ISO date still renders
  and still contributes nothing — cycle-2 item.
- **RVW-339 — a carried expense can be saved.** The unsaved row offered Delete only, so persistence
  meant retyping it (and leaving a duplicate ghost). It now offers **Save**: appends to the stored
  rows, assigns an id if absent, clears the carrier, announces *"Expense saved."*. Not offered while
  the store cannot be read, because writing then would replace the history (REQ-003 AC5).

Suite: **129 tests** (was 120), coverage still 100 % on all four metrics; all three gates green.

**Known limit introduced by this patch:** none. **Limit left open:** the read-path half of RVW-4
(above), and the five findings still open (RVW-336 partial, RVW-8/9/10, RVW-11).
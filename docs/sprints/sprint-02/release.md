---
gse:
  type: release
  sprint: 2
  branch: main
  traces:
    implements: [TASK-016, TASK-017, TASK-019]
  status: approved
  version: "0.3.0"
  tag: "v0.3"
  commit: "HEAD-at-tag"
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Release Notes — 0.3.0

## Overview

Sprint 2 made the project tell the truth in three places where it had stopped: the README
described an app two versions old, a stored date the app could not count was silently missing from
the total, and the CI gates were run by actions referenced through mutable tags. No user-facing
feature was added — that was the scope chosen at the Gate — and the cost is stated below.

## What's New

### Features

_None. This sprint was scoped to truth rather than capability (see Known Issues for what was
deliberately left out)._

### Improvements

- **The pipeline is pinned** — `actions/checkout` and `actions/setup-node` are referenced by commit
  SHA (`v4.4.0`), with `permissions: contents: read` and `persist-credentials: false` unchanged, a
  10-minute job timeout, run cancellation on superseded pushes, and a weekly Dependabot refresh
  (TASK-019, REQ-105).
- **The README describes the app that exists** — corrupt content is reported rather than read as
  empty, unrenderable rows are preserved and announced, classification exists, the error page
  exists, and the quality gates are documented (TASK-016, GAP-01).

### Bug Fixes

- **A stored date the app cannot count is reported, not silently dropped** — a row written by an
  older build (or edited by hand) as `10/11/2026` or `" 2026-11-10 "` used to render in the list and
  be excluded from the month total with no message. The read path now applies the same calendar-date
  rule as the write path, and the dashboard says how many rows could not be shown and that they are
  still stored (TASK-017, REQ-007).

## Breaking Changes

| Change | Migration Steps |
|---|---|
| A stored row whose date is not a real `YYYY-MM-DD` is **no longer listed**; it appears in the "could not be shown" notice instead, and the total excludes it | None required. The row is preserved untouched in storage and can be recovered by hand from `localStorage` until the repair path (TASK-018) ships. Nothing is deleted or rewritten. |

## Quality Summary

| Metric | Value |
|---|---|
| Test coverage | 100 % statements / branches / lines / functions (per-file line gate) |
| Tests passed | 143 / 143 across 12 files |
| Review findings open | 3 (all LOW, all test hygiene: RVW-8/9/10) |
| Health score | 9.14 / 10 |
| Security findings | 0 exploitable; 5 LOW control-integrity findings, all fixed (CI hardening, a false total, id source, refresh path) |

## Known Issues

| Issue | Severity | Workaround |
|---|---|---|
| A hidden row cannot be seen, exported or deleted in-app (TASK-018, `must` for sprint 3 — DEC-034) | Medium | Read it out of `localStorage` by hand |
| Two stored rows of `1.005` render `1.00` each but total `2.01` (TASK-020) | Low | The form's `step="0.01"` blocks it in a browser; only hand-edited or legacy rows are affected |
| M-04 — the real-browser blocked-storage check — has still never been run | Medium | 3 minutes: block storage in DevTools, add an expense, confirm the warning and that a reload removes it |
| `runs-on: ubuntu-latest` and `node-version: 22` remain mutable refs | Low | Outside REQ-105's scope; recorded in TCP-008 |

## Dependencies

| Dependency | Version | Change |
|---|---|---|
| react / react-dom / react-router | ^19.2.0 / ^19.2.0 / ^7.13.1 | none |
| No new runtime or dev dependency | — | the sprint added one GitHub Actions config file and no packages |

## Installation / Upgrade

```bash
npm ci
npm run test:run   # 143 tests
npm run build      # type-check + bundle + payload gate
```

## Contributors

- Faruk — scope decision (truth-only, 4 of 10 points), OQ-007 ("hide and report"), every Gate
- AI agent (GSE-One) — requirements, design, implementation, tests, review synthesis

## Sprint History

| Sprint | Goal | Items Completed |
|---|---|---|
| 1 | v0.2 — trustworthy storage, classification, quality gates, own GitHub | 6 of 6 tasks · 10 of 10 points |
| 2 | v0.3 — the app stops describing an older app and stops silently uncounting a date | 3 of 3 tasks · 3 of 10 points |

## Notes

The most useful thing this sprint produced was a smaller number: 3 of 10 points, spent entirely on
removing false statements. The sprint's own review then found two more false statements in the patch
that was meant to remove them, and a HIGH finding about a test-run record that did not exist. That
is not a reason to distrust the method; it is the reason the method has a review step.
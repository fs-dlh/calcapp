---
gse:
  id: PLN-001
  type: plan-summary
  sprint: 1
  branch: main
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-001]
    implements: [TASK-001, TASK-003, TASK-004, TASK-009, TASK-013, TASK-014]
---

# Sprint 1 — Plan Summary

**Goal:** v0.2 — make saving and reading an expense trustworthy, and get the work onto your own
GitHub.
**Mode:** full · **Budget:** 10 planned / 10 consumed / 0 remaining.

## Tasks

| Task | Title | Points | Status |
|---|---|---|---|
| TASK-009 | Point the repository at your own GitHub copy | 1 | delivered |
| TASK-001 | Trim the expense date before storing it | 1 | delivered |
| TASK-013 | Classify an expense as regular or once-off | 2 | delivered |
| TASK-004 | Generate expense ids without `crypto.randomUUID` | 1 | delivered |
| TASK-003 | Survive a storage failure instead of losing the expense | 3 | delivered |
| TASK-014 | Enforce quality gates in build and CI | 2 | delivered |

Retired during the sprint: TASK-011 (superseded by index-based deletion), TASK-012 (absorbed into
TASK-004), TASK-005 (already covered by the RVW-1 fix).

## Activity Flow

`collect` → `assess` → `plan` → `reqs` → `design` → `preview` → `tests` → `produce` (×6) →
`review` → `fix` → `deliver`. Nothing deferred by the plan; `preview` and `design` were both
justified for a UI sprint.

## Scope Changes

| When | Trigger | Change |
|---|---|---|
| 2026-12-03 | tactical replan | TASK-005 dropped (already satisfied by RVW-1), TASK-004 added (+1) |
| 2026-12-03 | user request | TASK-013 added (+2, REQ-006) |
| 2026-12-03 | user request | TASK-014 added (+1, REQ-104) |
| 2026-12-03 | design replan | TASK-003 2 → 3, TASK-014 1 → 2 (sprint to the 10-point ceiling) |
| 2026-12-04 | integration merge | TASK-001, 013, 004 merged before REVIEW (DEC-027, recorded override) |
| 2026-12-04 | review | DEC-028/029/030 changed the storage contract, the carrier and REQ-103 AC1 |

## Coherence

Budget: exactly consumed, no overrun. Scope drift: three additions and one removal, all gated and
recorded. Velocity: all planning in the first two sessions, all production in the third — the
sprint's own lesson is that the plan was ready long before the first task started.

## Outcome Metrics (calibration data)

- **Tasks:** 6 delivered, 0 carried over. **Points:** 10 planned, 10 delivered.
- **Tests:** 41 → 120 (3× growth), coverage 98.63 % → 100 % statements and branches.
- **Review:** 2 rounds (TST-SPEC + seven-perspective). 15 + 25 findings: 8 HIGH, 11 MEDIUM, 6 LOW.
  22 closed, 3 open by decision.
- **Defects found by review that the agent had already called green:** 8 HIGH, of which 2 were
  data-loss paths and 3 were tests that could not fail.
- **Agent claims corrected by review:** 3 numeric errors in evidence reports, 1 claim presented as
  an experiment that was an argument.
- **P16 counters at close:** consecutive_acceptances 0, pushback_dismissed 0,
  fix_attempts_on_current_symptom 0 — the learner pushed back or asked a question at nine Gates,
  which is the behaviour the counter exists to encourage.

## Risks

| Risk | Outcome |
|---|---|
| Three tasks editing two files | materialised as four conflict hunks; resolved by union, suite as referee |
| The carrier holding one expense | materialised as a real loss path, found by REVIEW, fixed by DEC-029 |
| The read guard dropping rows | materialised as a silent-delete path, found by REVIEW, fixed by DEC-028 |
| CI never executed | still true at close; the first push at delivery is its first run |

## Notes

The sprint's most transferable lesson: the agent's own "done" is not evidence. Every check that
mattered was made by a different perspective — the requirements analyst, the test strategist, the
devil's advocate — and the two worst defects were both invisible to 100 % coverage.
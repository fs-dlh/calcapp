---
gse:
  id: PLN-002
  type: plan-summary
  sprint: 2
  branch: main
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    implements: [TASK-016, TASK-017, TASK-019]
---

# Sprint 2 — Plan Summary

**Goal:** v0.3 — CalcApp stops describing an app it no longer is, and stops silently uncounting a
stored date.
**Mode:** full · **Budget:** 10 capacity, 3 consumed, 7 remaining (scope chosen at the Gate).

## Tasks

| Task | Title | Points | Status |
|---|---|---|---|
| TASK-017 | Surface a stored date the total cannot count | 1 | delivered |
| TASK-016 | Make the README describe the app that exists | 1 | delivered |
| TASK-019 | Pin the two GitHub Actions to commit SHAs | 1 | delivered |

Returned to the pool at the scope Gate: TASK-018 (repair path for hidden rows) and TASK-006 (test
tidy). Both are recorded, neither was silently dropped.

## Activity Flow

`collect` → `assess` → `plan` → `reqs` → `design` → **preview skipped** (no new screen, no new visual
language) → `tests` → `produce` (×3) → `review` → `fix` → `deliver`.

## Scope Changes

| When | Trigger | Change |
|---|---|---|
| 2026-12-04 | scope Gate | Truth-only: 4 of 10 points; the repair path and the test tidy deferred |
| 2026-12-04 | tactical replan | TASK-016 and TASK-017 swapped so the README describes the state that ships, not a future one |
| 2026-12-04 | review | TASK-018 (`must`) and TASK-020 added to the pool; DEC-034, DEC-035 recorded |

## Coherence

Budget: 3 of 10 used — the smallest sprint yet, and the first where the learner cut scope at the Gate
rather than adding to it. Scope drift: one swap, no additions to the sprint. Velocity: three tasks
produced in one session, all reviewed in the next.

## Outcome Metrics (calibration data)

- **Tasks:** 3 delivered, 0 carried. **Points:** 3 planned, 3 delivered.
- **Tests:** 132 → 143 (+11: 4 for REQ-007, 3 for REQ-105, 4 from review strengthening).
- **Review:** 4 perspectives (2 omitted by rule, not by convenience). 20 findings: 1 HIGH, 9 MEDIUM,
  10 LOW. 16 fixed, 2 turned into tasks, 2 into DECs.
- **Defects the review found in the agent's own claims:** the M-05 run record (HIGH), three tests
  that asserted shape instead of effect, two false numbers in the README that existed to remove false
  numbers, and a "no divergence" claim stronger than the code.
- **P16 counters at close:** 0 acceptances in a row, 0 dismissed pushbacks, 0 fix attempts on a
  symptom — the learner challenged or answered every Gate rather than accepting a default.

## Risks

| Risk | Outcome |
|---|---|
| README documents a state that does not exist yet | did not materialise — the task order was swapped before writing |
| Pinning breaks the job | did not materialise — CI green on the pinned run (TCP-008) |
| Hidden rows accumulate without a repair path | **materialised** — DEC-028's trigger fired; DEC-034 bounds it and TASK-018 leads sprint 3 |
| A third unreviewed-merge override | prevented by DEC-035: the trigger is restored and TASK-021 owns the choice |

## Notes

The sprint's transferable lesson: removing false statements is real work, and the work can itself
introduce false statements — the README fix shipped two wrong numbers, and the test-run evidence was
remembered rather than recorded. A review that reads claims, not only code, is what caught them.
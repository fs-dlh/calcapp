---
gse:
  type: requirement
  sprint: 2
  branch: main
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002, GAP-01, GAP-02]
    decided_by: [DEC-010, DEC-028]
---

# Requirements — Sprint 2

> ID convention: REQ-001..REQ-099 functional, REQ-101..REQ-199 non-functional.
> Sprint 2 carries over the sprint-1 requirements it must not break (REQ-001, REQ-002, REQ-006,
> REQ-101, REQ-102, REQ-103, REQ-104) and adds two.

## Scope of this cycle

Three tasks, two new requirements, one documentation task.

| Task | Requirements |
|---|---|
| TASK-016 Make the README describe the app that exists | REQ-002, REQ-006 (documentation of shipped behaviour) |
| TASK-017 Surface a stored date the total cannot count | **REQ-007** (new), REQ-001, REQ-101 |
| TASK-019 Pin the two GitHub Actions to commit SHAs | **REQ-105** (new), REQ-104 |

## Out of scope — deliberate, not forgotten

- **Repairing an uncountable stored row.** TASK-017 surfaces it; TASK-018 (in the pool) is what
  would let the user delete or export it. Deferred at the scope Gate, not overlooked.
- **Recurring expenses.** Still the capability REQ-006 fences to "cycle 3" — this sprint adds no
  user-facing feature.
- **Deployment.** GAP-03 was assessed and left out of the sprint.

## New functional requirement

### REQ-007 — A stored expense the app cannot count is reported, not silently excluded

- **Type:** functional
- **Actor:** the person opening the dashboard
- **Capability:** learn that a saved row exists which this app cannot count, instead of meeting a
  total that quietly disagrees with the list
- **Rationale:** `isRenderableExpense` accepts any non-empty date. A row stored as `10/11/2026` —
  written by an older build or edited by hand — renders in the list and is excluded from the total by
  `date.slice(0, 7)`. That is the *only* remaining way the app can be wrong about money, and it is
  the same silent-exclusion class REQ-101 was written for. Sprint 1 closed the write path
  (TASK-002); this closes the report.
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given a stored row whose `date` is not a real ISO calendar date (`YYYY-MM-DD`), when the
     dashboard renders, then the row is **reported** in the "could not be shown" notice and is not
     silently counted, and not silently omitted.
  2. Given such a row, when the notice is shown, then the row is **preserved in storage** — not
     rewritten, not deleted — and the count in the notice equals the number of unrenderable rows.
  3. Given only rows this build can render and count, when the dashboard renders, then **no notice**
     appears.
  4. Given a padded legacy row (`" 2026-11-10 "`), when the dashboard renders, then it is treated
     exactly like AC1 — reported, preserved, not counted. *This changes presentation, not the fence:*
     DEC-010 still declines to repair it; REQ-007 declines to stay silent about it.
- **Traces:** derives_from (TASK-017) | tested_by (TST-045, TST-046, TST-047, TST-048)

## New non-functional requirement

### REQ-105 — The pipeline that runs the gates is pinned and least-privilege

- **Type:** non-functional (supply chain)
- **Actor:** whoever reads a green build and believes it
- **Capability:** trust that the job which runs the coverage, payload and advisory gates executes
  code that cannot be silently retargeted
- **Rationale:** REQ-104 made the gates real; a gate run by an action referenced through a mutable
  `@v4` tag is a gate whose runner can change without a commit. `permissions: contents: read` and
  `persist-credentials: false` are already in place (sprint 1); the references are not pinned.
- **Metric:** number of actions referenced by a mutable ref — target 0.
- **Target:** both `actions/checkout` and `actions/setup-node` pinned to a 40-character commit SHA,
  with the human-readable version in a trailing comment.
- **Measurement:** inspect the workflow file; the CI run on the push that lands it must be green.
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given the workflow file, then every `uses:` line names a 40-character SHA, not a tag or branch.
  2. Given the pinned workflow, when a push lands it, then the CI run completes successfully — a
     pin that breaks the job is not a pin.
  3. Given the workflow, then the job still runs with `permissions: contents: read` and without
     persisted credentials.
- **Traces:** derives_from (TASK-019) | tested_by (TST-057, TST-058, M-05 → TCP-008)

## Amended requirement

### REQ-101 — Data integrity: nothing this build accepts is silently excluded *(amended)*

The original metric covers expenses saved **through this build's add flow**, and its fence (DEC-010)
excludes rows written by an earlier build with surrounding whitespace in the date. Sprint 2 adds a
second clause rather than widening the metric:

> A row this build **cannot count** — because its stored date is not a real ISO date — must be
> reported (REQ-007). It stays outside the zero-exclusion metric, and inside the "never silent" rule.

This keeps the metric reachable by design (RVW-101's objection) while removing the last silence.

**Measurement of the second clause:** TST-045–TST-048 — a non-ISO stored row is reported, not
counted, and not rewritten; the count in the notice is exact. The zero-exclusion metric keeps its
sprint-1 tests (TST-041, TST-042, TST-044).

## Traceability Matrix

| Req | Task | Tests | Status |
|---|---|---|---|
| REQ-007 | TASK-017 | TST-045, TST-046, TST-047, TST-048 | approved |
| REQ-105 | TASK-019 | TST-057, TST-058, M-05 (`test-reports/TCP-008.md`) | approved |
| REQ-002, REQ-006 | TASK-016 | documentation, verified by reading the README against the code | draft |
| REQ-001, REQ-101, REQ-104 | unchanged | sprint-1 suite (132 tests) | approved |

## Quality checklist (ISO 25010, abbreviated for a 4-point sprint)

| Dimension | Covered? | Note |
|---|---|---|
| Functionality | yes | REQ-007 is the only new behaviour; REQ-105 the only new constraint |
| Reliability | yes | REQ-007 is a reliability requirement in disguise: it removes a silent disagreement |
| Maintainability | yes | TASK-016 keeps the project's own description true, which is maintainability of knowledge |
| Security | yes | REQ-105 |
| Performance / Usability / Accessibility / Compatibility | unchanged | no new UI, no new data path |

## Open Questions

- **OQ-007** — Should an uncountable row be *hidden* (as REQ-007 AC1 implies, via the "could not be
  shown" notice) or *shown with a marker* ("not counted")?
  - resolves_in: REQS
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-007
  - resolved_at: "2026-12-04"
  - resolved_in: REQS
  - answer: "Hide it and report it. One state, one message, already built and tested; a row marked
    'not counted' would leave the list and the total disagreeing in front of the user. The amount
    returns to the list only when the repair path exists (TASK-018)."
  - answered_by: user
  - confidence: high
  - traces: [REQ-007]
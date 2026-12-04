---
gse:
  type: methodology-feedback
  sprint: 1
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-001, RVW-315, RVW-331, RVW-328, DEC-027]
    implements: []
---

# Sprint 1 — Methodology Feedback

## Summary

Six themes, all from one sprint of GSE-One v0.93.6 on a React/TypeScript project with a beginner
learner. The two that matter most: **ATDD's expected-fail check cannot detect a test that cannot
fail** (it happened twice in one sprint), and **a Gate promised in prose is not enforced** (a
known data-loss finding shipped because the promised Gate was never presented). Both are cheap to
fix and both would have changed this sprint's outcome.

## Observations grouped by theme

### Theme 1: ATDD cannot detect an unfalsifiable test

- **Observation.** TST-006's first version asserted "50 generated ids are all different" and passed
  against an implementation that ignored the stored ids — the coverage report showed the
  collision-retry line had executed zero times. TST-033 repeated the same shape one level up (clock
  not frozen), so `makeId([])` would have passed the whole suite. Both tests satisfied the
  expected-fail check, because the *behaviour* was missing at red time; the check cannot tell that
  the assertion is too weak to notice the behaviour.
- **Sources.** `tests/id.test.ts` history; TCP-004 §"A test that could not fail"; RVW-328.
- **Proposed improvement.** Require one sentence in the red commit body: *"this test fails if …"*.
  The reviewer can check a claim; a reviewer cannot check a green tick. Optionally, a mutation spot
  check on the single most important test per task.

### Theme 2: A Gate promised in prose is never enforced

- **Observation.** During TASK-013 the single-slot carrier was escalated as RVW-315 with the explicit
  sentence "it becomes a Gate at the start of TASK-003". TASK-003 began, the Gate was never
  presented, and the data-loss behaviour shipped. REVIEW found it, not the process.
- **Sources.** `docs/sprints/sprint-01/review.md` RVW-315; `status.yaml → review_findings_open`;
  conversation at TASK-003.
- **Proposed improvement.** An activity-entry scan: any open finding whose text contains "Gate" must
  be presented before PRODUCE advances past the task it was deferred to.

### Theme 3: Evidence is branch-scoped and hand-counted

- **Observation.** Four numeric claims in three reports could not be produced by the tree they
  described: TCP-005 "21 failed / 41 passed of 62" (the tree had 78), commit `2c08c84` "34 passed"
  (40), TCP-006 "73/73" (a branch, not the delivered tree) and "101,845 B gzip" (pre-merge). No
  report described the integrated tree until one was written after REVIEW complained.
- **Sources.** RVW-331, RVW-332, TCP-004/005/006, TCP-007.
- **Proposed improvement.** Generate the numbers from the run output and record the commit hash with
  them; add a mandatory integration campaign (TCP-NNN at the merged tree) before DELIVER.

### Theme 4: Branch-only + review-at-end forces a bad choice

- **Observation.** With one branch per task cut from `main` and REVIEW running only after all tasks,
  two branches conflicted before review and TASK-003 would have added two more. The sprint chose to
  override the "unreviewed merge" Hard guardrail (DEC-027) rather than defer four conflicts. The
  plan's own mitigation ("each task's branch merges before the next opens") assumed a cadence the
  workflow does not produce.
- **Sources.** DEC-027; `plan.yaml → risks`; the two staged merges.
- **Proposed improvement.** Reconcile the plan template with the workflow: either sanction
  merge-on-green, or default `git.strategy: worktree` with an integration branch (as the skill
  describes) so review sees one integrated ref.

### Theme 5: P16 integrity counters are never written

- **Observation.** `counters.py health` reported `{"stale": true, "transitions_since_last_write": 9,
  "last_write": null}` at resume. The three counters (`consecutive_acceptances`,
  `pushback_dismissed`, `fix_attempts_on_current_symptom`) are read by the P16 rules and the coach,
  but no activity writes them.
- **Sources.** `/gse:resume` Step 6 output; `status.yaml → counters_last_write: ""`.
- **Proposed improvement.** Wire the writes into the activities that observe the events (Gate
  acceptance → incr; Discuss/why-challenge → reset), or retire the counters rather than leave the
  backstop permanently red.

### Theme 6: `complexity_budget` scores a finished sprint as 0

- **Observation.** The formula `remaining / total` yields 0/10 for a sprint that consumed exactly its
  budget — raising "Sprint budget nearly exhausted" on the sprint that finished on plan. Recorded at
  `/gse:health` for sprint 1 and written into `docs/health-history.yaml`.
- **Sources.** `docs/health-history.yaml`; `/gse:health` computation 2026-12-04.
- **Proposed improvement.** Score overrun instead (`10 - max(0, consumed - total) * k`), or exclude
  the dimension at DELIVER where "remaining" is not a risk signal.

## Totals

| Item | Count |
|---|---|
| Raw observations (coach ledger + conversation) | 15 |
| Themes | 6 |
| Themes drafted as tickets (cap 3) | 3 (T1, T2, T5) |
| Local export only | 3 (T3, T4, T6) |

## Next steps

- `docs/sprints/sprint-01/methodology-feedback.md` (this file) is shareable as-is.
- `.gse/compound-tickets-draft.yaml` holds the three drafted tickets; `/gse:integrate` Axe 2 presents
  each one for approval before anything is submitted to `nicolasguelfi/gensem`, and states that
  submission is public.
- Dedup check run at 2026-12-04 against open issues: no matches for any of the three themes.
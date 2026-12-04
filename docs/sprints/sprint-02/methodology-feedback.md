---
gse:
  type: methodology-feedback
  sprint: 2
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002, DEC-028, DEC-033, RVW-351]
    implements: []
---

# Sprint 2 — Methodology Feedback

## Summary

Four themes from a three-task sprint. The two that matter: **decision records contain review triggers
that nothing ever reads** (DEC-028's had fired before any human noticed), and **the recurring test
defect is "shape vs effect"** — five instances across two sprints, every one caught by a reviewer and
none by the suite. Both are cheap to address and neither is in the method today.

## Observations grouped by theme

### Theme M1: Decision triggers are written and never read

- **Observation.** `DEC-028` carries an explicit review trigger: *"if hidden rows accumulate without a
  repair path"*. Sprint 2 widened the mechanism that hides rows, deferred the repair path at a scope
  Gate, and the trigger became true — silently. The security reviewer found it by reading the
  decisions file, not by any check. The journal states conditions nobody evaluates.
- **Sources.** `.gse/decisions.md` (DEC-028, DEC-034); `docs/sprints/sprint-02/review.md` RVW-357.
- **Proposed improvement.** Add a REVIEW checklist step: enumerate every open DEC whose `Review
  trigger` is set and ask "is this now true?". It is a grep and a judgement, and it makes the journal's
  own promise real.

### Theme M2: Tests assert shape instead of effect

- **Observation.** Three tests in sprint 2 checked that a control *looked* right: a 40-hex reference
  (a fabricated `000…0` passes), the presence of `contents: read` (a job-level `write-all` overrides
  it), and the presence of `lines: 100` (`autoUpdate: true` retires the floor). Sprint 1 contributed
  two more in the same family. In all five cases the suite stayed green and a reviewer found it.
- **Sources.** RVW-363, TRW-328, TCP-004 §"A test that could not fail"; `docs/learning/LRN-003`.
- **Proposed improvement.** Extend the red-commit falsifiability sentence with a second clause: *"a
  fabricated value must fail this test."* Where the effect is unavailable locally (a pin's realness
  needs a CI run), the method should say the shape test is insufficient on its own and require the
  run record.

### Theme M3: Evidence is recorded from memory

- **Observation.** REQ-105's only falsifiable criterion is "the pinned run is green". The run happened,
  the agent saw it, and nothing was written down — no run id, head SHA or verdict — until REVIEW made
  it a HIGH finding. Sprint 1 had the same shape with four hand-counted numbers that did not reconcile.
- **Sources.** RVW-351, TCP-005/006 corrections, TCP-008.
- **Proposed improvement.** Make the evidence artefact part of the activity that produces it: DELIVER
  and TASK should refuse to close a criterion whose evidence is a command output unless a `TCP-` (or an
  M- entry) records id + SHA + verdict at the moment of the run.

### Theme M4: Guardrail overrides normalise

- **Observation.** Two sprints, two recorded overrides of the same P11 Hard guardrail ("unreviewed
  merge"). The second (DEC-033) was written **after** the merges, attributed the override to a
  one-word user instruction ("integrate") that named an action rather than a trade-off, weakened the
  first decision's trigger from "REVIEW before DELIVER" to "if a third sprint repeats this", and
  created no work item. That is a precedent wearing a decision's clothes.
- **Sources.** DEC-027, DEC-033, DEC-035; `docs/sprints/sprint-02/review.md` RVW-367.
- **Proposed improvement.** A DEC that overrides a guardrail must, in the same commit, create the work
  item that removes the need for the override. No work item → the override is not accepted, it is
  deferred.

## Totals

| Item | Count |
|---|---|
| Observations | 5 |
| Themes | 4 |
| Tickets drafted this sprint | 0 (learner chose local export; the three sprint-1 drafts remain in `.gse/compound-tickets-draft.yaml`) |

## Next steps

- This file is shareable as-is.
- `docs/learning/LRN-003-assert-the-effect.md` turns M2 into something the learner can use immediately.
- M1 and M4 are, in my reading, the two worth sending upstream when you next look at the ticket drafts.
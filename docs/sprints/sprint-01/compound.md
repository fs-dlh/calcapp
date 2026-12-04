---
gse:
  type: compound
  sprint: 1
  branch: main
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-001]
    implements: [TASK-001, TASK-003, TASK-004, TASK-009, TASK-013, TASK-014]
    decided_by: [DEC-026, DEC-027, DEC-028, DEC-029, DEC-030]
---

# Compound — Sprint 1

## Axe 1: Project Capitalization

### What Went Well

- **Acceptance tests written before the code, and shown failing.** TASK-001 and TASK-013 each opened
  with a committed red test whose failure message named the real defect (`" 2026-11-10 "` vs
  `"2026-11-10"`; a missing `classificationLabel`). The green commit then could not redefine success.
- **The gates were made to fail before being called done.** The coverage gate named
  `src/pages/Home.tsx` at 53.84 %; the payload gate reported "exceeded by 1845 B"; the audit wrapper
  refuses to print "clean" on an npm error payload. Both red paths are quoted in `c6cc047`.
- **The independent review paid for itself.** Eight HIGH findings in work already reported green,
  including two paths that could destroy a stored expense and three tests that could not fail.
- **Every decision has a reason on the record.** DEC-026 (AC7 moved), DEC-027 (integrity override),
  DEC-028/029/030 (the three REVIEW decisions) each state options, rationale, horizon and trigger.

### What Could Be Improved

- **Two evidence reports stated numbers the tree could not produce** (TCP-005's "of 62", commit
  `2c08c84`'s "34 passed"). Counts were recalled rather than computed.
- **A test that could not fail appeared twice** — TST-006's first version, then TST-033 — even after
  the first was caught. The expected-fail check does not detect unfalsifiable tests.
- **No campaign described the integrated tree** until TCP-007, written after REVIEW complained.
- **M-04 (real browser, blocked storage) was never run.** The one check that exercises the real API.

### Patterns Discovered

1. **A result type at the boundary, a view at the UI.** `ReadResult` carries the rows as parsed
   *and* the renderable subset; writers append to the rows. Tolerance without loss.
2. **Keep the raw array, render a filtered view.** Any guard that drops data must not be the thing
   that writes it back.
3. **A carrier is a lifetime decision, not a data structure.** Module-level list = survives
   navigation, dies on reload — exactly what the warning promises.
4. **Total functions for user-facing vocabularies.** `classificationLabel(unknown) → one of six` is
   where tolerance lives, so the reader and the renderer cannot disagree.
5. **Gate scripts must validate their input.** A payload of `{"error": …}` parsed as a report is how
   a security gate prints "clean" without auditing.

### Best Practices Confirmed

- Commit the red test separately; the diff is the evidence that the test preceded the code.
- Assert the announcement (`role`, text, focus policy), not just the presence of a message.
- Spawn gate scripts as child processes in tests and assert exit codes; never re-implement the gate.
- Compute evidence numbers from the run, in the same commit that records them.

### Learning Notes Generated

- `docs/learning/LRN-001-tests-that-cannot-fail.md`
- `docs/learning/LRN-002-where-state-lives.md`

### Technical Debt (added to the backlog pool)

| Item | Why |
|---|---|
| Retry a carried expense (RVW-339) | a carried row can only be read or discarded |
| Pin the two Actions to commit SHAs (RVW-336) | major-tag pinning is a supply-chain gap |
| A repair path for hidden rows (DEC-028 consequence) | preserved, but invisible and unrepairable |
| M-04 as a recorded manual check | the only real-API evidence for the central risk |

## Axe 2: Methodology Capitalization

**7 raw workflow observations** (3 axes: quality_trends, engagement_pattern, process_deviation,
sprint_velocity, profile_calibration) plus **8 conversation-level observations**, consolidated into
**6 themes**.

| Theme | Observation (with source) | Improvement proposal |
|---|---|---|
| **T1 — ATDD cannot detect an unfalsifiable test** | TST-006's first version proved nothing (coverage showed the retry line at 0 executions); TST-033 repeated it (unfrozen clock). Both passed the expected-fail check because the *behaviour* was missing, not the assertion. | Require, in the red commit body, one sentence: *"this test would fail if …"* — a falsifiability statement the reviewer can check. |
| **T2 — Evidence is branch-scoped and hand-counted** | TCP-005 "of 62" (78), `2c08c84` "34" (40), TCP-006 "73" (branch) and "101,845 B" (pre-merge). REVIEW found all four. | Generate the numbers from the run output and record the commit hash with them; add one integration campaign after merge (now TCP-007). |
| **T3 — A Gate promised in prose is not enforced** | RVW-315 was escalated at TASK-003 in writing; the Gate was never presented, and the single-slot carrier shipped. | An activity-entry scan: any open finding whose text names a Gate must be presented before PRODUCE moves past it. |
| **T4 — Branch-only + review-at-end forces a bad choice** | DEC-027 had to override the unreviewed-merge guardrail or accept four compounding conflicts; the plan's mitigation assumed merges as tasks finish. | Reconcile the plan mitigation with the strategy: either merge each task when it turns green, or use the integration branch the method defaults to. |
| **T5 — P16 integrity counters are never written** | `counters.py health` reported `stale: 9, last_write: null` at `/gse:resume`; the counters have never moved. | Wire the counter writes into the activities that should make them (Gate acceptance, Discuss selection), or retire the metric rather than leave it blind. |
| **T6 — `complexity_budget` scores a finished sprint as 0** | The literal formula `remaining / total` gives 0/10 for a sprint that consumed exactly its budget, raising "nearly exhausted" on the sprint that finished on plan. | Define the dimension as overrun-based (`10 - max(0, consumed - total) * k`), or exclude the dimension at DELIVER. |

**Methodology feedback route:** both — exported to `methodology-feedback.md` and drafted as
three tickets in `.gse/compound-tickets-draft.yaml` for `/gse:integrate` Axe 2 to submit after a
per-ticket, public-submission Gate.

**Workflow ledger:** 7 raw observations across 5 axes condensed into 5 summary entries below
(§ Axe 2 ledger maintenance).

## Axe 3: Competency Capitalization

**Skills practised this sprint** — test-first with a real red step; reading a stack trace to
distinguish "behaviour missing" from "test broken"; discriminated unions at a boundary; module scope
and lifetime; judging a warning sentence for truth; deciding scope under a fixed budget (three
additions, one removal, one AC split).

**Concepts that needed explaining** (from `docs/tracking.md` rows 33–39): the levels of a test
strategy; why a test must be able to fail; what an upstream is; the difference between "shown" and
"counted"; why merging before review needed an override.

**Competency map (proposal, not applied):**
- `test-driven development`: beginner → **practising** (two full red→green cycles, both reviewed)
- `requirement analysis`: beginner → **practising** (five amendments, each with a reason)
- `git branching and merging`: beginner → **practising** (branches, merges, conflicts resolved)
- `code reading`: beginner → **beginner-plus** (the level walkthrough was answered, not demonstrated)

**Next learning targets:** "what a review is for" and "how a warning can be false" — both surfaced
this sprint and neither has a learning note yet.
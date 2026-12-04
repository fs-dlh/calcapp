---
gse:
  type: compound
  sprint: 2
  branch: main
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    implements: [TASK-016, TASK-017, TASK-019]
    decided_by: [DEC-031, DEC-032, DEC-034, DEC-035]
---

# Compound — Sprint 2

## Axe 1: Project Capitalization

### What Went Well

- **The scope was cut, not grown.** Four of ten points, chosen at the Gate by the learner — the first
  sprint where the answer to "how ambitious?" was "less". Everything selected finished.
- **The document task was moved behind the code it describes.** Writing the README first would have
  recreated GAP-01 in miniature; the swap is recorded in the plan's scope changes.
- **The test suite got stronger after review, not just greener.** Four tests were rewritten to assert
  effect rather than shape, and the count went 139 → 143 without a single new feature.
- **The evidence for the pin was recorded at the moment it existed** — after REVIEW pointed out that
  a memory is not a record.

### What Could Be Improved

- **The README, written to remove false statements, shipped two.** The test count was already stale
  when the task merged, and it claimed CI runs `test:run` when CI runs `test:coverage`.
- **Three tests asserted the appearance of a control**: a 40-hex string that could be `000…0`, a
  permission string that a job-level override defeats, a config string that `autoUpdate` retires.
- **DEC-028's review trigger fired and nothing watched for it.** The decision journal states
  conditions; nothing reads them.

### Patterns Discovered

1. **Assert the effect, not the shape.** A test that checks *that a thing looks right* passes for a
   fabricated value; a test that checks *what happens* cannot. Three instances in one sprint.
2. **A pinned reference needs a run to be real.** Shape assertions and provenance sentences are both
   cheap; the run is the only falsifier.
3. **Documentation tasks belong after the code they describe.** Otherwise the document describes a
   state that has not happened — which is the defect the task was created to fix.
4. **A validity rule has one definition and two call sites with different coercions** — the writer
   trims, the reader does not. Sharing the predicate is necessary, not sufficient; the invariant has
   to be written down (DEC-031 as amended at REVIEW).

### Best Practices Confirmed

- Record an observation in the artefact at the moment it is made, with an id and a verdict.
- When a document is the deliverable, the verification is a reviewer reading it against the code —
  say so in the evidence field instead of inventing a test.
- A guardrail override recorded *after* the fact is a precedent, not a decision; restore the trigger
  and give the choice an owner.

### Learning Notes Generated

- `docs/learning/LRN-003-assert-the-effect.md`

### Technical Debt (recorded as tasks, not prose)

| Task | Why |
|---|---|
| TASK-018 — repair path for hidden rows (`must`) | DEC-028's trigger fired; rows are preserved but unreachable (DEC-034) |
| TASK-020 — rounding: row-level vs total-level | two `1.005` rows render `1.00` each and total `2.01` |
| TASK-021 — choose the integration model | two overrides in two sprints (DEC-035) |
| TASK-006 — tidy the four LOW test findings | still open from sprint 1 |

## Axe 2: Methodology Capitalization

**4 themes**, from 5 conversation-level observations. The coach ledger held no raw sprint-2 entries
(the coach did not run this sprint), so §2.7 is a silent no-op.

| Theme | Observation | Improvement proposal |
|---|---|---|
| **M1 — Decision triggers are written and never read** | DEC-028 says "review trigger: if hidden rows accumulate without a repair path". Sprint 2 made that true; nothing noticed until a reviewer read the decision file. | Give `.gse/decisions.md` triggers a place in REVIEW's checklist: grep every open DEC's trigger and ask "is this now true?". Cheap, and it is the decision journal's own promise. |
| **M2 — "Shape vs effect" is the recurring test defect** | Three instances this sprint (pin, permissions, coverage config); two in sprint 1 (TST-006, TST-033). Every one was caught by REVIEW, none by the suite or the gate. | Extend the falsifiability sentence in the red commit: "*a fabricated value must fail this test*". A test that cannot tell a real pin from `000…0` is a shape test. |
| **M3 — Evidence is recorded from memory** | M-05 (the pinned run) was observed and not written down; the previous sprint had four hand-counted numbers that did not reconcile. | Make the evidence artefact mandatory at the moment of the run: run id + head SHA + verdict, in a `TCP`, before the task closes. |
| **M4 — Integration overrides normalise** | DEC-033 was written after the merges, attributed a Hard-guardrail override to a one-word instruction, and weakened DEC-027's trigger. | A DEC that overrides a guardrail must create the work item that removes the need for it, in the same commit. DEC-035 + TASK-021 is the shape. |

**Methodology feedback route:** pending the Gate below.

## Axe 3: Competency Capitalization

**Skills practised:** cutting scope under a fixed budget; judging an assertion's strength ("would a
fake pass?"); reading a CI workflow as code; treating a decision record as a live document rather than
an archive; correcting your own prose twice in one sprint.

**Concepts explained this sprint** (from `docs/tracking.md` rows 40–41 and the session): why a
documentation task has no test; what "shape vs effect" means for a test; what a commit SHA pins that a
tag does not; why a schedule is not a check for newer versions.

**Competency map (proposal, not applied):**
- `test design`: practising → **competent for this project** (recognises a weak assertion when shown;
  did not yet catch one unaided)
- `requirements discipline`: practising → **competent** (chose the harder amendment over widening a
  metric)
- `scope management`: practising → **competent** (cut from 10 to 4 points, and the sprint closed)

**Next learning targets:** "how to tell a strong assertion from a weak one before a reviewer does" and
"what a decision record is for" — LRN-003 covers the first; the second has no note yet.

## Submitted Issues

Recorded by `/gse:integrate` Axe 2 (2026-12-04). Public issues on the upstream repository, labelled
`ai4se-ed2`; dedup-checked immediately before submission.

| Ticket | Issue | Theme | Source in this project |
|---|---|---|---|
| TICKET-001 | https://github.com/nicolasguelfi/gensem/issues/20 | ATDD needs a falsifiability sentence | TST-006, TST-033, TCP-004 |
| TICKET-002 | https://github.com/nicolasguelfi/gensem/issues/21 | Deferred Gates and decision triggers | RVW-315, DEC-028, RVW-357 |
| TICKET-003 | https://github.com/nicolasguelfi/gensem/issues/22 | P16 counters never written | `/gse:resume` health output, M3 |

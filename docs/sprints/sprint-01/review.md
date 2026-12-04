---
gse:
  type: review
  sprint: 1
  branch: main                           # branch-only strategy (DEC-008)
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-001, TASK-001, TASK-003, TASK-004, TASK-009, TASK-013, TASK-014]
    reviews: [docs/sprints/sprint-01/test-strategy.md, docs/sprints/sprint-01/reqs.md, docs/sprints/sprint-01/design.md]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-101, REQ-102, REQ-103, REQ-104]
---

# Review — Sprint 1

> This file opened with the TST-SPEC pass (2026-12-04). It did not exist before that pass; the
> highest RVW number anywhere in the sprint was **RVW-310** (`preview.md`), so numbering continues
> at RVW-311. No number at or below RVW-310 has been reused or altered.

## Test specifications review (TST-SPEC) — 2026-12-04

**Perspective:** test-strategist · **Tier:** Specifications (spec §6.5) · **Scope:** 39 TSTs
(9 unit / 23 integration / 7 policy) against 10 REQs, 5 components and the 41 existing tests.

**Verdict:** the specification is unusually strong — 8 of 8 testable `must` REQs carry a TST, every
Given/When/Then maps to an identifiable AC, and no TST is tautological. Two HIGH findings block
PRODUCE, both because a defect of the exact class this sprint exists to fix would pass unnoticed:
one new warning's announcement is never asserted, and the behaviour that motivated DEC-024 has no
regression test.

**Coverage summary:** REQ-001 ✅ · REQ-002 ✅ · REQ-003 ✅ · REQ-004 ✅ · REQ-005 exempt
(RVW-108, M-01..M-03) · REQ-006 ✅ · REQ-101 ✅ · REQ-102 ✅ (AC2–AC4; AC1 see RVW-319) ·
REQ-103 ✅ (AC2; AC1 see RVW-311) · REQ-104 ✅.

**Pyramid judgement — accepted.** 23 % / 59 % / 0 % / 18 % against the spec §6.1 web-frontend
baseline (≈50/30/20) is a real deviation, and it is defensible here: the arithmetic is already
covered, every new risk sits at the storage→component seam, and E2E has a recorded P8 alternative
with an honest 1-year horizon. The deviation is justified in the strategy, as the checklist
requires. Two caveats, one filed (RVW-321), one not: 4 of the 9 "unit" tests (TST-003/004/005/009)
drive `localStorage` and are seam tests, so the *strict* unit share is 5/39 = 13 %, not 23 % — the
argument still holds, but the stated ratio overstates unit coverage.

### Findings

> **Dispositions — applied 2026-12-04, same session as the review.** RVW-311, 312, 313, 314, 316, 317,
> 318, 321, 322, 323, 325 → applied to `test-strategy.md`. RVW-319 → backfilled (`reqs.md`
> `tested_by` ×10 + matrix; TST-050 gained the suite-shrink check). RVW-320 → expected under `atdd`,
> re-checked at REVIEW. RVW-324 → deferred to DELIVER. **RVW-315 → open**: a Gate before TASK-003,
> not a test comment. Both HIGH findings are closed.

#### RVW-311 [HIGH] [TST-SPEC] — The read-failure warning's announcement is never asserted

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-022, TST-023, TST-031 — against REQ-103 AC1
- **Detail:** REQ-103 AC1 is explicit that *each* new warning renders in `role="alert"` **and
  receives focus** (`tabIndex={-1}`), and its own **Measurement** field names
  `getByRole('alert')` "in the tests for REQ-002 and REQ-003". TST-027 asserts role + focus, but
  only for the failed-save warning. TST-022/023 assert the read-failure message's *text* and the
  absence of "No expenses yet" — nothing about `role`, nothing about focus. TST-031 says "an
  announced warning reads …" without specifying the assertion.
- **Impact:** `Home` could render the store-unreadable warning as a plain `<p>` and every test would
  pass. That is the sprint's most consequential warning (the whole store is unreadable), and the
  failure would be invisible to the sprint's own evidence. REQ-103 and REQ-002 are both `must`.
- **Recommendation:** add to TST-022 (and TST-023): the element returned by `getByRole('alert')`
  carries the full message, `document.activeElement` is that element, and it has `tabIndex={-1}`.
  Add role + focus assertions to TST-031 for the delete-failure warning. ~6 lines, no new TST.
- **Confidence:** Verified (REQ-103 text and all three TSTs read directly).

#### RVW-312 [HIGH] [TST-SPEC] — Nothing reproduces RVW-302: the carrier's in-app-navigation lifetime is untested

- **perspective:** test-strategist
- **Location:** `test-strategy.md` — missing scenario between TST-026 and TST-029; `design.md`
  DEC-024; `preview.md` RVW-302
- **Detail:** DEC-024 replaced router location state with the `pending.ts` module store for exactly
  one stated reason: router state was stripped after one render, so "adding a second expense
  destroyed the first while the warning blamed reload" (RVW-302). No TST exercises that path.
  TST-026 asserts the row immediately after submit; TST-029 asserts it is gone after a reload;
  TST-040 asserts the carried classification. A carrier that dies on the *next* navigation — the
  precise implementation RVW-302 rejected — passes all three.
- **Impact:** A real defect of the class this sprint exists to fix would ship, and the fixed HIGH
  finding gets no regression anchor (checklist: *bug fixes include regression tests anchored to the
  originating RVW-*). REQ-003 AC1's "carried in session state" is the `must` criterion at stake.
- **Recommendation:** add **TST-043** (integration, ~10 lines): failed save → dashboard shows the
  row and its warning → navigate to `/add` and back to `/` → both are still present. Anchored to
  RVW-302. Pair it with RVW-315's decision on what a second failed add does.
- **Confidence:** Verified.

#### RVW-313 [MEDIUM] [TST-SPEC] — TST-020 and TST-021 cannot be produced through the real date control

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-020, TST-021 — REQ-001 AC2, AC3
- **Detail:** The date control is `<input type="date">` (`ExpenseForm.tsx:70`, and REQ-001's own
  out-of-scope note relies on it). A date input sanitises a non-conforming value to the empty
  string: measured on this repo's jsdom (26.1.0), assigning `" 2026-11-10 "` yields `""` while
  `"2026-11-10"` survives. So "submit an expense with a padded date" is unreachable by
  `fireEvent.change` on the real control — and by a real user.
- **Impact:** The implementer will hit this in the RED step and resolve it ad hoc, most likely by
  calling the submit handler directly — silently demoting REQ-001 AC2 from an end-to-end claim to a
  unit claim. Worse, TST-021's "stored from a padded input" is ambiguous: if it seeds storage via
  `saveExpenses` with a padded date, the row stays excluded from the total *after* the fix too
  (TASK-001 is write-path-only by DEC-010), so the test can never go green honestly.
- **Recommendation:** settle the seam in the strategy, in one line. Preferred: TST-001 is the honest
  proof of AC1/AC2 (the trim lives in `validateExpense`, and every add path passes through it);
  recast TST-020 as "the add flow stores the value `validateExpense` trimmed", driven through the
  form's `onAdd` callback; restate TST-021 as a clean stored date plus a unit assertion that
  `monthTotal` excludes a padded one, which documents DEC-010's accepted exclusion. If AC2 is meant
  to be enforced on read instead, that is a scope change and needs a DEC-.
- **Confidence:** Verified for jsdom 26.1.0 (measured); Moderate for the real browser (HTML
  value-sanitisation algorithm — verify once in a browser before relying on the reasoning).

#### RVW-314 [MEDIUM] [TST-SPEC] — TST-026 and TST-031 demand opposite outcomes for the same delete

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-026 (edge case) vs TST-031 — REQ-003 AC1 vs AC6
- **Detail:** TST-026's precondition is that `setItem` throws, and it requires "deleting that row
  removes the alert". TST-031's precondition is that `setItem` throws during a confirmed delete, and
  it requires "the row stays in the list and storage is unchanged". Deleting the carried row
  satisfies both preconditions and two contradictory outcomes. REQ-003 carries the same conflict
  (AC1 "the alert disappears when the unsaved row is deleted" vs AC6 "the row stays").
- **Impact:** TASK-003 will reach a genuinely unsatisfiable pair in its RED step and must choose
  without authority — the textbook route to a weakened test in an `atdd` sprint.
- **Recommendation:** state the resolution in the strategy, and note it for the REQ at DELIVER:
  deleting a row that was never stored is a session-only removal that performs **no write**, so it
  clears both the row and its alert; AC6 governs rows that exist in storage. One sentence in
  TST-026, one in TST-031.
- **Confidence:** Verified (both TSTs and both ACs quoted).

#### RVW-315 [MEDIUM] [TST-SPEC] — TST-026 freezes "one unsaved expense" — silent loss of the first, with no requirement behind it

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-026 edge case 3 — `pending.ts` (design §3, DEC-024)
- **Detail:** "a second failed add replaces the carrier rather than appending (one expense by
  design)" turns the loss of the first unsaved expense into specified, tested behaviour. No REQ
  authorises it: REQ-003 AC1 promises the expense is "carried in session state", and the learner's
  recorded intent (`reqs.md`, elicitation summary) is "*losing a typed expense is the worse
  failure*". `preview.md` state 3 does not disclose it.
- **Impact:** The one data-loss path this round deliberately chose to fix is re-created one level
  up, and the suite reports it as correct. Low likelihood, high cost, permanent once the test exists.
- **Recommendation:** raise it as a Gate before TASK-003 rather than settling it in a test comment:
  either the carrier holds a list (`remember()` appends, `clear(index)`) — ~10 lines plus two
  assertions — or the single-slot limit is accepted explicitly, with the loss stated in the warning
  copy. Do not leave the behaviour pinned only by an edge-case bullet.
- **Confidence:** Verified (TST text, DEC-024, elicitation summary).

#### RVW-316 [MEDIUM] [TST-SPEC] — REQ-004 AC4 is proven at `makeId` level only; the caller's wiring is untested

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-006 — REQ-004 AC4
- **Detail:** AC4 is written at flow level: "the module is re-imported … and **a further expense is
  added**". TST-006 changes the subject to a direct `makeId(existing)` call with the ids handed in.
  That proves the function honours its parameter; it does not prove `AddExpense` passes the stored
  ids. A caller doing `makeId([])` keeps TST-006 green and restores the cross-session collision
  RVW-202 was raised to prevent.
- **Impact:** A duplicate-id regression would pass the suite; the only remaining guard is TST-054,
  which forbids `crypto.randomUUID`, not a bad argument.
- **Recommendation:** keep TST-006 and add one flow-level assertion — with `getRandomValues` and
  `Date.now` frozen and rows already stored, submit through the form and assert the new id differs
  from every stored id. One extra `it()` in TST-033's file.
- **Confidence:** Verified.

#### RVW-317 [MEDIUM] [TST-SPEC] — TST-025 admits an outcome DEC-017 and the preview forbid

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-025 — REQ-002 AC4, DEC-017, `preview.md` Inform-tier list
- **Detail:** "no monthly total is rendered, **or** it is labelled unavailable" is a disjunction, so
  the test passes on either branch. The design settled it: DEC-017 — an unreadable store replaces
  both list and total — and the preview rejected a dimmed total reasoning "a dimmed `0.00 €` is
  still a readable claim". As written, a greyed-out or `NaN`-labelled total beside the warning
  passes.
- **Impact:** The tolerated branch is the one the design excluded; a test with two acceptable
  outcomes cannot localise a defect.
- **Recommendation:** assert the design's decision: no total element, no `Total:` label and no
  `0,00 €` in the unreadable state, keeping TST-024 as the only place `0,00 €` may appear. If the
  "labelled unavailable" branch is genuinely wanted, amend REQ-002 AC4 and DEC-017; keeping both
  costs nothing to write and proves nothing.
- **Confidence:** Verified.

#### RVW-318 [MEDIUM] [TST-SPEC] — TST-052 omits two of REQ-104 AC3's own cases

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-052 — REQ-104 AC3, DEC-007
- **Detail:** AC3 says the wrapper exits 1 for `high` **or `critical`** in the production tree, and
  TST-052's title claims "the production tree only". The test covers high → 1, moderate → 0,
  unreachable → 0. A wrapper that ignores `critical` passes; a wrapper that reddens on a *dev-only*
  high advisory — the case DEC-007 tolerates via `--omit=dev` — also passes.
- **Impact:** The supply-chain gate, this sprint's only security-adjacent control, is declared
  proven while two of its documented branches are unexercised.
- **Recommendation:** add `audit-critical.json` (→ exit 1, names the package) and
  `audit-dev-high.json` (→ exit 0) to TST-052's fixture table. Two files, no new TST.
- **Confidence:** Verified (`--omit=dev` and the severity list are in AC3).

#### RVW-319 [MEDIUM] [TST-SPEC] — Bidirectional traceability is missing: `tested_by` is empty on all 10 REQs

- **perspective:** test-strategist
- **Location:** `reqs.md` `**Traces:** … tested_by (—)` ×10 and the Traceability Matrix (all "—");
  `test-strategy.md` frontmatter (no TST↔REQ list)
- **Detail:** Each TST points at its REQ, and the Coverage Map is accurate — the strategy's direction
  works. The reverse link was never written: every REQ still reads `tested_by (—)` and the matrix
  column is empty. Separately, REQ-102 AC1 has no mechanical check at all — the coverage map offers
  "review diff of `tests/`", a human step, while the measurable half ("all 41 pre-existing tests
  still present and passing") is asserted nowhere.
- **Impact:** Requirements coverage computed from REQ→TST links reads 0 %, so the health dashboard
  and DELIVER's must-REQ guard cannot see this sprint's real coverage (8/8 testable `must` REQs).
  The one REQ with no TST (REQ-005) becomes indistinguishable from the nine that have eight.
- **Recommendation:** backfill `tested_by` from the Coverage Map before PRODUCE closes (~39
  mechanical edits), and give REQ-102 AC1 one assertion — a checked-in baseline of the 41 test
  titles compared in CI, or at minimum a test-count floor in TST-050's scope.
- **Confidence:** Verified.

#### RVW-320 [MEDIUM] [TST-SPEC] — 39 TSTs declared, 0 implemented

- **perspective:** test-strategist
- **Location:** `test-strategy.md` (whole document) — `tests/` (41 pre-existing tests, no `TST-NNN`
  marker anywhere)
- **Detail:** One aggregated record of the deterministic TST-COVERAGE cross-check, which would
  otherwise emit 39 separate findings. The sprint runs `atdd`: every TST is written and seen failing
  inside its own task, so declared-but-unimplemented is the expected state before PRODUCE and says
  nothing about this document's quality. Not expanded per TST, by instruction.
- **Impact:** None at this stage. The HIGH findings above concern specification content, not missing
  files.
- **Recommendation:** re-run the cross-check at REVIEW, when every TST must exist in `tests/` with
  its literal `TST-NNN` marker. Expected outcome then: 39/39 found; anything missing is a real
  finding, not this one.
- **Confidence:** Verified.

#### RVW-321 [MEDIUM] [TST-SPEC] — The policy bucket exceeds the spec's band and absorbs four acceptance tests

- **perspective:** test-strategist
- **Location:** `test-strategy.md` §Test Strategy (Pyramid target) and §Policy Tests
- **Detail:** 7/39 = 18 % policy sits above the spec §6.1 band (baseline 5 %, "raisable to 10–15 %
  for strict-architecture projects"). The cause is classification: policy tests are structural
  guards derived from `design.md` / DEC- entries. TST-054 (no direct `randomUUID`), TST-055 (acyclic
  graph) and TST-056 (lint + tsc) are that. TST-050/051/052/053 are the four acceptance criteria of
  REQ-104 — a `should` feature — counted as policy because they happen to run as scripts.
- **Impact:** The published ratio misdescribes the suite, and the misclassification hides that a
  `should` REQ consumed 4 of 7 static checks in a 10-point sprint.
- **Recommendation:** classify TST-050..053 as acceptance (keeping them in the static section, which
  is useful), leaving policy at 3/39 = 8 % — inside the band — and record the corrected ratio. No
  test changes.
- **Confidence:** Verified (band per the `tests` skill's §6.1 reference; definition of a policy test
  per the same skill).

#### RVW-322 [LOW] [TST-SPEC] — TST-029's "reload" is proved by the module system, not by the app

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-029 — REQ-003 AC4
- **Detail:** `vi.resetModules()` plus a remount guarantees an empty `pending.ts` by construction: a
  fresh module instance starts with an empty variable whatever the app does with it. The assertion
  does discriminate against a `localStorage`/`sessionStorage`-backed carrier (which would survive),
  so it is not vacuous — but it proves the carrier is module-scoped, not that "after a reload the
  expense really is gone" as a user experiences it.
- **Impact:** Low: the property is true for the chosen mechanism, and the E2E that would prove it is
  deliberately out of scope.
- **Recommendation:** make the discrimination explicit — assert that neither `localStorage` nor
  `sessionStorage` holds the carried expense before and after the simulated reload, and say in the
  TST that "reload" means a fresh module graph. That turns an implicit assumption into a guard.
- **Confidence:** Verified.

#### RVW-323 [LOW] [TST-SPEC] — TST-050's red path has no evidence requirement

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-050 vs TST-051
- **Detail:** TST-051 requires "both paths quoted in the commit body"; TST-050 requires the
  non-zero exit but says nothing about recording it. Both halves of TST-050 ("a test covering a line
  is removed → non-zero") are manual demonstrations that cannot be automated — they become evidence
  only if someone writes them down.
- **Impact:** The claim "the coverage gate is enforced, not merely displayed" would rest on an
  unrecorded action, which is exactly the distinction REQ-104 exists to make.
- **Recommendation:** add the same clause to TST-050: both paths quoted in the commit body, with the
  named file and metric.
- **Confidence:** Verified.

#### RVW-324 [LOW] [TST-SPEC] — TST-030 leaves REQ-003 AC5's warning copy unpinned

- **perspective:** test-strategist
- **Location:** `test-strategy.md` TST-030 — REQ-003 AC5
- **Detail:** Every other warning in the cycle is asserted against a literal string; AC5's ("the
  warning says the expense is kept for this session only") is paraphrased, so the test can only
  assert that some text appeared. Paraphrase is where "kept for this session" quietly becomes
  "saved".
- **Impact:** Low — the requirement itself does not pin the sentence, so the test cannot invent it —
  but the requirement's whole point is that the wording be literally true.
- **Recommendation:** pin the sentence in REQ-003 AC5 at DELIVER (one line) and quote it in TST-030,
  as TST-022 and TST-031 already do.
- **Confidence:** Verified.

#### RVW-325 [LOW] [TST-SPEC] — Every storage-failure path is stubbed; no compensating manual check

- **perspective:** test-strategist
- **Location:** `test-strategy.md` §Notes ("the one gap this strategy cannot close") and §Manual
  verification (REQ-005 only)
- **Detail:** 100 % of this sprint's evidence for its central risk comes from
  `vi.spyOn(Storage.prototype, …)`. jsdom will not produce a real quota error, a blocked storage
  partition, or a real screen-reader announcement. The gap is stated honestly — but unlike REQ-005
  it has no compensating control at DELIVER.
- **Impact:** Low today; it is the difference between "we tested the failure" and "we tested our
  model of the failure".
- **Recommendation:** add M-04 to the manual table, run once at DELIVER: in a real browser, block
  the origin's storage (DevTools → Application → Storage), add an expense, then confirm the "Not
  saved" row, its announcement, and that a reload removes it. Three minutes, and the only check that
  exercises the real API.
- **Confidence:** Verified (gap acknowledged in the strategy; the mitigation is a proposal).

### TST-SPEC checklist disposition

| Checklist item | Result |
|---|---|
| Scenario exactness vs source AC | 34/39 exact; TST-006 (RVW-316), TST-020/021 (RVW-313), TST-025 (RVW-317), TST-052 (RVW-318) drift |
| No tautological specs | ✅ none vacuous; TST-025 is disjunctive (RVW-317), TST-029 partly harness-driven (RVW-322) |
| Boundary coverage (empty / zero / max / error) | ✅ empty (`[]`, `""`), zero amount, all six classifications, three unreadable shapes, duplicate ids; ✗ budget boundary (exactly 150 000 B), `critical` severity (RVW-318) |
| Trace coherence | ✅ TST→REQ valid, no dangling IDs; ✗ REQ→TST empty (RVW-319) |
| `quality_gap` TSTs | N/A — no TST carries the flag; REQ-103 (announcement) is the closest and is under-covered (RVW-311) |
| Pyramid placement consistent | ✅ levels match the declared plan; policy bucket over-weighted (RVW-321) |
| Every `must` REQ materialized | ✅ 8/8 testable (REQ-005 manual by RVW-108) |
---

# Multi-perspective review — seven passes (2026-12-04)
# Review — Sprint 1

> Seven perspectives: code quality, security, architecture, UX/accessibility, requirements, test
> strategy (IMPL tier), devil's advocate (P16). Every reviewer read the integrated tree
> (`0c038bf..HEAD`, 25 product files, +1304/−92). The suite was executed at HEAD: **12 files,
> 92 tests, 92 passed; coverage 100 % on every `src/` file** with the per-file line gate active.
>
> Numbering continues from the TST-SPEC pass (RVW-311..325). Duplicate findings from different
> perspectives are merged and the perspectives are named.

## Verdict

The application code survived all seven passes: no XSS sink, no injection, no path by which a
stored value or an error object reaches the DOM, and all four warning strings are constant and
true in the single-failure case. No pre-existing test was weakened; DEC-026's AC7 is proven twice;
DEC-027's merge arithmetic reconciles.

What did not survive: **the read guard can destroy rows it cannot render**, **the carrier loses a
typed expense when a second save fails**, **two acceptance criteria have no test that would fail on
regression**, and **the sprint's own evidence package states numbers that the tree cannot produce**.
The gates built in TASK-014 are real child-process gates — and two of them fail open.

## Findings

| ID | Sev | Finding | Perspectives | Status |
|---|---|---|---|---|
| RVW-326 | **HIGH** | Rows rejected by the read guard are dropped from the model, and the next add/delete re-serialises the filtered list over the key — silent destruction of stored data. Reproduces RVW-201 one level down. | architect, code, requirements | fixed — DEC-028 |
| RVW-327 | **HIGH** | The carrier holds one expense; a second failed save overwrites the first with no message. The failure mode (quota) is sticky, so the loss is deterministic. RVW-315 was escalated and never decided. | UX, architect, code, requirements | fixed — DEC-029 |
| RVW-328 | **HIGH** | TST-033 cannot fail for the reason it claims: the clock is not frozen, so the two ids differ regardless of what the caller passes. `makeId([])` in the flow passes the whole suite. | test-strategist, requirements | fixed — TST-033 observes makeId |
| RVW-329 | **HIGH** | REQ-003 AC4 ("lost if you reload") has no test. Replacing the module carrier with `sessionStorage` keeps all 92 tests green and makes the warning false. | test-strategist, requirements | fixed — TST-029 |
| RVW-330 | **HIGH** | "The carried expense is shown but not counted" is asserted nowhere: no test has a stored row and a carried row at once, so counting it — or printing a total beside an unreadable store — passes. | test-strategist | fixed — TST-030 |
| RVW-331 | **HIGH** | The evidence is arithmetically wrong: TCP-005 claims 21 failed / 41 passed "of 62" (the tree had 78 tests; 21 / 57), commit `2c08c84` claims 34 passed (it was 40), TCP-006 reports 73/73 for a branch, and **no report describes the delivered tree (92)**. | devil's advocate | corrected — TCP-007 |
| RVW-332 | **HIGH** | TASK-009's branch is **not merged**: `TCP-001`, `produce-TASK-009.md` and the REQ-005 record exist only on `chore/fix-github-remote`. The delivered tree carries evidence for 5 of 6 tasks; a `must` REQ has no campaign in `main`. | devil's advocate | fixed — TASK-009 branch merged |
| RVW-333 | HIGH | "A naive time-plus-count implementation fails this test" was never executed — no mutation, no quoted red output, unlike the gates. The underlying property holds; the claim was dressed as an experiment. | devil's advocate | corrected — TCP-004 note |
| RVW-334 | MEDIUM | `audit-runtime.mjs` **fails open**: npm's `{"error":…}` parses as a report with no `vulnerabilities`, so the gate prints **"Audit clean"** and exits 0 when the audit never ran. Its own test pins this as correct. | security, code, devil's advocate | fixed — exits 2 on an error payload |
| RVW-335 | MEDIUM | `BUNDLE_BUDGET=abc` → `NaN` → `total > NaN` is false → the payload gate silently passes. | security, code, test-strategist | fixed — budget validated |
| RVW-336 | MEDIUM | CI: no `permissions:` block, `checkout` persists its token, actions on mutable major tags. | security | fixed — permissions + credentials (sprint 1), SHA pinning (TASK-019, v0.3) |
| RVW-337 | MEDIUM | `deleteFailed` is never cleared on the carried-row path, and the pending alert outranks it: after a refused delete, deleting the *carried* row shows **"Not deleted"** for a delete that succeeded. REQ-003 AC6's message can be false. | code, architect | fixed — deleteFailed reset |
| RVW-338 | MEDIUM | One alert slot, three causes: a pending expense masks a refused delete, and an `'unwritable'` pending masks a read failure — the entire saved history hidden under an unrelated message. | architect, code | fixed — every cause rendered |
| RVW-339 | MEDIUM | The carrier is never flushed: nothing can save a carried expense once storage recovers; the only affordance is Delete, which is also **unconfirmed** while stored rows ask for confirmation. | UX, architect | **OPEN — no retry** |
| RVW-340 | MEDIUM | The module carrier is not reset between tests (`setup.ts` clears storage and stubs, not `pending`); `AddExpense.test.tsx` never clears it, and fake timers leak on a mid-test failure. The suite is order-dependent. | code, test-strategist | fixed — setup.ts clears carrier + timers |
| RVW-341 | MEDIUM | The storage-failure stubs throw from `getItem`/`setItem`, but a blocked origin throws on the **`localStorage` getter** — a path nothing pins, and the comment at `storage.test.ts:51` names quota as a `getItem` failure, which it is not. | test-strategist | fixed — accessor-throws test |
| RVW-342 | MEDIUM | 8 of 42 declared TSTs have no implementation (010, 029, 041, 042, 044, 050, 053, 056) while `reqs.md` `tested_by` and the coverage map assert they exist. TCP-006's "closes the strategy's last orphan" was false by eight. | requirements, devil's advocate | fixed — all 8 TSTs written |
| RVW-343 | MEDIUM | The helper sentence for the classification select is not associated with it (`aria-describedby` missing), and the control is labelled "Classification" where the approved preview says **"Type"**. | UX | fixed — aria-describedby + "Type" |
| RVW-344 | MEDIUM | The form's own error is not tied to its field, not focused, and `aria-invalid` stays true after the value is corrected. The dashboard's announcement rule was never applied where errors originate. | UX | fixed — tied, focused, cleared |
| RVW-345 | MEDIUM | `gates.test.ts`: the boundary test depends on file order (shared temp dir), and `afterAll(() => expect(dir).toBeTruthy())` cannot fail. | test-strategist | fixed — per-test dirs |
| RVW-346 | LOW | REQ-103 AC1 mandates `role="alert"` **and** focus; together they commonly double-announce, and focus falls to `<body>` when the alert unmounts. The requirement, not the code, is the cause. | UX | fixed — DEC-030 |
| RVW-347 | LOW | Stale justifications: `makeId`'s comment still says Home deletes every row matching an id (deletion is by position now); the row key concatenates an id that contributes nothing. | code | fixed — comments |
| RVW-348 | LOW | Narrower-than-claimed assertions: TST-026 accepts "Not saved" anywhere (AC1 says *at the front*), TST-021 proves only the exclusion half of REQ-001 AC3, TST-037 never performs the second add REQ-006 AC4 names. | requirements | fixed — front marker + second add |
| RVW-349 | LOW | "npm never reports what it was told to omit" is a universal claim about a version-dependent tool; the DEC-007 tolerance is proven by a flag match, not by a fixture. | devil's advocate | corrected — TCP-006 note |
| RVW-350 | LOW | Indentation drift in `src/expense.ts` and `tests/expense.test.ts`; no formatter in the toolchain. | code | fixed — indentation |

## What was checked and holds

- **No weakened test.** Of 39 deleted assertion lines, the only semantic inversion is `storage.test.ts`
  corrupt-JSON (`[] → unreadable`), demanded verbatim by REQ-002 AC1. The two `ExpenseForm`/`AddExpense`
  amendments remain exact-match and *gained* a field.
- **DEC-027's arithmetic:** 41 + 3 = 44, +13 = 57, +6 = 63, and each merge was re-run green.
- **DEC-026 / AC7** is proven in the flow (`AddExpense.test.tsx`) and in the carrier (`Home.test.tsx`).
- **TASK-011's deferral** is recorded with its reason; the guard it targeted no longer exists.
- **The per-file coverage gate** is structurally as specified, and `src/main.tsx`'s exemption is written.
- **Security:** no `console.*` in `src/`, every `catch` discards the exception, all warning strings are
  constants, no secrets committed, no `innerHTML`/`eval`/`dangerouslySetInnerHTML`.

## Decisions required (Gates)

1. **Read guard** — reject the whole store when any row is unrenderable, or preserve raw rows through
   every write. (RVW-326)
2. **Carrier** — a list, a blocking single slot, or the current single slot with the loss stated.
   (RVW-327, RVW-339)
3. **REQ-103 AC1** — amend the announcement rule, or keep it and accept the double announcement.
   (RVW-346)

## Fix list after the Gates (in order)

RVW-328 · 329 · 330 (tests that must be able to fail) → RVW-331 · 332 (evidence and the missing
merge) → RVW-334 · 335 · 336 (gates that fail open) → RVW-337 · 338 (false warnings) → RVW-340 · 341
(test isolation and the getter stub) → RVW-342 (orphan TSTs) → RVW-343 · 344 (form and helper) →
RVW-345 · 347 · 348 · 350 (small corrections).
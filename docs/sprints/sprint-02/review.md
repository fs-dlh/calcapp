---
gse:
  type: review
  sprint: 2
  branch: main
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002, TASK-016, TASK-017, TASK-019]
    implements: [REQ-007, REQ-105, REQ-101]
---

# Review — Sprint 2

> Four perspectives on the integrated tree: requirements, test strategy (IMPL tier), security, and
> devil's advocate. Architecture and UX were not run — this sprint has no new component, no
> data-model change and no new screen (design §1; preview skipped with a reason). The reduction is
> stated rather than silent.
>
> Suite at review: 139 tests, coverage 100 %. At the close of FIX: **143 tests**.

## Verdict

No exploitable defect, and no unfalsifiable test this time — all seven new tests fail against the
pre-fix code, verified from the red commits. What the review did find is the project's recurring
weakness in a new form: **assertions that prove the appearance of a thing rather than the thing**
(a pin's shape, a permission string's presence, a config's text), plus **two false statements in the
README that the sprint existed to make true**, and **one claim — M-05 — that had no record at all**.

The sharpest finding was not about code: DEC-028's own review trigger ("hidden rows accumulate
without a repair path") had fired, and nothing recorded it.

## Findings

| ID | Sev | Finding | Source | Status |
|---|---|---|---|---|
| RVW-351 | **HIGH** | REQ-105 AC2 (the pinned run is green) had no execution record anywhere — a memory, not evidence | requirements | fixed — `test-reports/TCP-008.md` |
| RVW-352 | MEDIUM | REQ-007/REQ-105 still read `tested_by (—)` and the matrix said "to be written" while six tests were green | requirements | fixed |
| RVW-353 | MEDIUM | TST-045 never asserted the *total*, and no test had a countable and an uncountable row in the same month | requirements, test-strategy | fixed — mixed fixture, `Total: 10.00 €` |
| RVW-354 | MEDIUM | TST-048 proved "reported" and "not counted", never "preserved"; a padded-only special case would survive it | requirements, devil's advocate | fixed — shared fixture + storage assertion |
| RVW-355 | MEDIUM | REQ-101's second clause was measured in fact, untraceable in form | requirements | fixed — Measurement line added |
| RVW-356 | LOW | README: "136 after v0.3" (it was 136 when written, 139 when merged) and CI "runs `test:run`" (it runs `test:coverage`) | requirements, devil's advocate | fixed — 143, drift-resistant wording |
| RVW-357 | MEDIUM | DEC-028's review trigger fired: hidden rows are permanent, unreachable and still consume quota | security | **DEC-034 · TASK-018 is `must` for sprint 3** |
| RVW-358 | LOW | CI on a public repo with no `timeout-minutes` and no `concurrency` | security | fixed |
| RVW-359 | LOW | Pins frozen with no refresh path; the weekly cron re-ran the same SHAs | security | fixed — `.github/dependabot.yml` |
| RVW-360 | LOW | `Total: 0.00 €` shown above "N could not be shown" when every row is hidden — DEC-017's claim through a new door | security | fixed — no total when nothing is countable |
| RVW-361 | LOW | Ids generated from `expenses`, not `rows`, so a new id could collide with a hidden row | security | fixed — `existingIds(rows)` |
| RVW-362 | MEDIUM | TST-047 asserted silence with no positive control; the empty-store case was declared but unwritten | test-strategy | fixed |
| RVW-363 | MEDIUM | TST-057/058/050 asserted the *shape* of the workflow and config, not their effect: `@0…0` passed, `permissions: write-all` overrode, `autoUpdate: true` retired the floor | test-strategy | fixed — named actions, single permissions block, `autoUpdate` absent |
| RVW-364 | LOW | A present-tense comment in `tests/Home.test.tsx` said the guard still accepted any date — false since the fix in the same sprint | test-strategy | fixed |
| RVW-365 | LOW | DEC-031's "no divergence" was too strong: the predicate is shared, but the writer trims and the reader does not | devil's advocate | fixed — the invariant stated exactly |
| RVW-366 | LOW | "The only remaining way the app can be wrong about money" was false: two `1.005` rows render `1.00` each and total `2.01` | devil's advocate | **TASK-020** |
| RVW-367 | MEDIUM | DEC-033 was written after the merges, attributed a guardrail override to a one-word instruction, and weakened DEC-027's trigger — normalisation, not governance | devil's advocate | **DEC-035 · TASK-021** |
| RVW-368 | MEDIUM | The SHA provenance sentence used placeholders (`<owner>/<repo>`) — a template, not a transcript | devil's advocate | fixed — TCP-008 carries the real command and outputs |
| RVW-370 | LOW | The strategy said "2 acceptance checks" where the specs say policy | devil's advocate (note) | fixed |

## What was checked and holds

- **No unfalsifiable test.** `46633e5` touched only the test file and recorded 3 failures; `4aea187`
  only the policy tests and recorded 2. The sprint-1 class did not recur.
- **`isCalendarDate` is genuinely one function** — one import, no second regex.
- **"Never write back a shorter list" (DEC-028) still holds** after the guard widened: every writer
  appends to `rows`, and TST-046 pins storage with a deep-equal.
- **Both pins are real**: `refs/tags/v4` resolves to the same commits, and the CI log names the
  checkout SHA. Pinning was a behavioural no-op — it froze what `@v4` already pointed to.
- **DEC-032 named its user-visible cost before the fact** — the standard the other records were held to.

## Decisions taken during FIX

- **DEC-034** — the hidden-row trigger is bounded; TASK-018 leads sprint 3.
- **DEC-035** — DEC-033's trigger restored to "REVIEW before DELIVER"; TASK-021 owns the integration
  model choice.
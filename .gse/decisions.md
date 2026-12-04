# Decision Journal

<!-- Append DEC-NNN entries below. Gate/Inform: full format. Auto-tier: logged in decisions-auto.log. -->
<!-- Target: .gse/decisions.md -->
<!-- This is the AUTHORITATIVE format — spec §11 and activities reference this template. -->

<!-- Begin DEC entries below this line. Entries are appended chronologically. -->

### DEC-001 — Adopt `main` as the baseline instead of resuming the rehearsal sprint

- **Sprint:** null
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Adopt `main` as a fresh sprint-0 baseline, running HUG first, and leave the "Rehearsal Learner" sprint-1 lineage on its tags.
- **Context:** `.gse/` held only `registry`; a complete sprint-1 run existed on divergent refs (`p7-start`, `p7-branch/*`) authored by a demo identity. Both paths were technically open — `main` has touched no `src/` file since `v0.1`, so a merge would have applied cleanly.
- **Options considered:** 1. HUG first, then adopt `main` (chosen) · 2. Adopt with a default profile · 3. Merge `p7-start` and resume at FIX · 4. Discuss
- **Excluded alternative:** Merge `p7-start` — excluded because its commits are a rehearsal, not the learner's work, and it would hand them a sprint they did not do, carrying 2 tasks stuck in `fixing`, 28 findings and health 6.3.
- **Rationale:** The course grades the learner's own traversal of the method; a clean baseline plus the open findings in `docs/review.md` preserves every real defect without preserving someone else's answers.
- **Consequences:** Now: one setup session instead of an instant resume. 3 months: traceability starts from a committed baseline rather than an unexplained divergence. Reversible: the tags remain; nothing was deleted.
- **Traces:** derives_from: [docs/review.md]

### DEC-002 — Working mode: Full

- **Sprint:** null
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Run the project in Full mode.
- **Context:** Complexity assessment scored CI/CD as present, 41 existing tests, 20 dependencies and a container image — the Full-mode conditions.
- **Options considered:** 1. Full (chosen) · 2. Lightweight · 3. Micro · 4. Discuss
- **Excluded alternative:** Lightweight — excluded as the working mode because it removes the design, preview and review steps, which are exactly the exercises the course records in `docs/tracking.md`.
- **Rationale:** The learner is enrolled in the course and must produce the graded artefacts; Full is also the only mode where the 13-point pool forces a real selection against the 10-point capacity.
- **Consequences:** Now: nine steps per cycle. 3 months: every change carries a written reason. Reversible: `/gse:go` can downgrade and scaffold removal, at the cost of the artefacts already produced.
- **Traces:** derives_from: [docs/tracking.md]

### DEC-003 — Existing documents are not annotated

- **Sprint:** null
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Leave `docs/plan.md`, `docs/review.md` and `docs/tracking.md` unmodified; link them by reference only.
- **Context:** Adopt mode offers to add traceability frontmatter to pre-existing artefacts.
- **Options considered:** 1. Leave untouched (chosen) · 2. Label all three · 3. No linking at all
- **Rationale:** The three files are the learner's own day-2 output and, for the tracking sheet, a course document the trainer reads; rewriting them risks destroying evidence of what the learner actually wrote.
- **Consequences:** Now: no automated trace from those docs. 3 months: they stay readable as authored. Reversible: labelling can be done later without loss.
- **Traces:** derives_from: [docs/tracking.md]

### DEC-004 — Explain every GSE-One concept on first use

- **Sprint:** null
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Every GSE-One term is named and explained in one plain sentence the first time it appears in a session, and the learner may add learning goals at any time.
- **Context:** The learner is studying the methodology itself; the beginner output filter normally hides GSE/agile vocabulary, which would prevent exactly that.
- **Options considered:** 1. Merge the rule into `main` (chosen) · 2. Keep it on the branch · 3. Reconsider the mode first
- **Rationale:** A teaching rule that exists only in a conversation dies with the conversation; the project file is read at the start of every session.
- **Consequences:** Now: slightly longer messages at first mention. 3 months: the learner accumulates the real vocabulary. Reversible: remove the rule from `AGENTS.md`.
- **Traces:** derives_from: [TASK-010]

### DEC-005 — Gate answers are recorded in `docs/tracking.md`

- **Sprint:** null
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** After each Gate, the learner's answer is appended to the agent-kept log at the end of `docs/tracking.md`.
- **Context:** The course audit reads the tracking sheet; a decision kept only in chat is invisible to it.
- **Options considered:** 1. Merge the log into `main` (chosen) · 2. Keep it on the branch · 3. Learner corrects the rows first
- **Rationale:** The sheet is the only artefact the trainer reads that records what the learner *chose*, as opposed to what the agent produced.
- **Consequences:** Now: one extra edit per session. 3 months: a complete supervision record. Reversible: the file is plain Markdown.
- **Traces:** derives_from: [docs/tracking.md]

### DEC-006 — The decision journal lives in `.gse/decisions.md`, the sheet is synced at session end

- **Sprint:** null
- **Type:** methodology-deviation
- **Tier:** Inform
- **Date:** 2026-12-03
- **Decision:** Gate decisions are appended to `.gse/decisions.md` immediately (a record-only path, committable on `main`), and summarised into `docs/tracking.md` once per practice session rather than once per Gate.
- **Context:** `docs/tracking.md` is not a record-only path for the protect-`main` guardrail, so every single-row write would need its own branch and its own merge Gate — cost with no benefit.
- **Rationale:** Splitting the authoritative journal (machine-committable) from its course-facing summary (batched) keeps the guardrail intact and the record complete.
- **Consequences:** Now: the sheet can lag its journal by one session. 3 months: no drift, since the journal is the source. Reversible.
- **Traces:** derives_from: [DEC-005]

### DEC-007 — Dependency advisories deferred, not ignored

- **Sprint:** null
- **Type:** architectural
- **Tier:** Inform
- **Date:** 2026-12-03
- **Decision:** The 3 critical and 1 high dev-only advisories (`vitest`, `@vitest/coverage-v8`, `cross-spawn`, `ws`) are recorded and investigated by TASK-008 rather than upgraded now.
- **Context:** `AGENTS.md` pins the stack and forbids upgrading without asking; the advisories sit in the testing toolchain, not in code shipped to users.
- **Rationale:** Upgrading four major versions mid-course risks the 41-test safety net that everything else depends on; measuring the cost first is cheaper than a blind upgrade.
- **Consequences:** Now: a known exposure confined to the development environment. 3 months: TASK-008 either closes it or produces an accepted-risk record. Reversible.
- **Traces:** derives_from: [TASK-008]

### DEC-008 — Task branches follow the course convention, no integration branch, no worktrees

- **Sprint:** 1
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Each task gets `feat/…`, `fix/…`, `test/…` or `chore/…` off `main` and merges into `main` when green. `git.strategy: branch-only`, `branch_prefix: ""`, no `gse/sprint-01/integration` branch, no worktrees.
- **Context:** Full mode's defaults (sprint integration branch, `gse/sprint-NN/…` names, one worktree per task) contradict `AGENTS.md` rule 3, which mandates one branch per task from the main line with course names. The rehearsal run left this conflict unresolved; the first task would have improvised an answer.
- **Options considered:** 1. Course convention, no worktrees (chosen) · 2. GSE default (integration branch + worktrees) · 3. GSE names without worktrees · 4. Discuss
- **Excluded alternative:** The GSE default — excluded because a solo learner gains no isolation from a second working copy, and the branch names the trainer reads would no longer match the project file.
- **Rationale:** The written project rules and the graded artefacts outrank a tool default; GSE supports `branch-only` as a first-class strategy, so only the naming and the integration branch are a deviation.
- **Consequences:** Now: branch names are explicit on every TASK (`git.branch`), nothing is derived from a prefix. 3 months: the repo history matches the course rubric. DELIVER merges task branches into `main` one at a time instead of from an integration branch. Reversible: two config keys plus renames.
- **Traces:** derives_from: [TASK-009, TASK-001, TASK-003, TASK-005]

### DEC-009 — Sprint 1 scoped to 6 points, not the 10-point capacity

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Sprint 1 contains TASK-009, TASK-001, TASK-003 and TASK-005 — 6 of 10 available points. TASK-002, 004, 006, 007, 008 and 011 stay in the pool.
- **Context:** The pool held 13 points against 10 of capacity. REQS, DESIGN, PREVIEW and TESTS are all paid before the first task ships, and that setup cost had never been calibrated for this learner. The coach argued for 5-6 points; the agent had first proposed 10 and changed position on that argument.
- **Options considered:** 1. 5-6 points, must-haves plus one (chosen) · 2. Full 10-point cycle · 3. Rank the pool before cutting · 4. Discuss
- **Excluded alternative:** The 10-point cycle — excluded because an uncalibrated first sprint that stalls before DELIVER teaches the wrong lesson and produces no closed loop to measure.
- **Rationale:** The first cycle is the calibration. One task crossing produce → review → deliver is worth more than eight half-done, and the must-priority items total 5 points, leaving room for one should.
- **Consequences:** Now: ~4 points of pool deferred. 3 months: cycle 2 is sized from measured velocity rather than assumption. Reversible: a tactical replan can pull pool items in.
- **Traces:** derives_from: [PLN-001]

### DEC-010 — Tactical replan: TASK-005 dropped, TASK-001 stays narrow

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Sprint 1 is now TASK-009 + TASK-001 + TASK-003 (4 points). TASK-005 is deferred because its acceptance criterion is already satisfied; TASK-001 stays at 1 point (write-path trim only) instead of widening to 2.
- **Context:** Asked what a 2-3 task demo would show, verification of `tests/storage.test.ts` showed RVW-7's condition is met by the RVW-1 fix (:35 covers five wrong shapes, :44 covers a mixed list of seven broken rows). The agent then proposed widening TASK-001 to 2 points — *after* the plan had been approved — and the learner declined the widening.
- **Options considered:** 1. Drop TASK-005, widen TASK-001 to date integrity (5 pts) · 2. Drop TASK-005, keep TASK-001 narrow (4 pts, chosen) · 3. Rewrite TASK-005 as the genuinely missing coverage (6 pts) · 4. Leave the approved plan (6 pts)
- **Excluded alternative:** Rewriting TASK-005 — excluded for this cycle because it adds 2 points against a one-day deadline, and because duplicate-id coverage is better designed together with TASK-004's id fallback (now tracked as TASK-012).
- **Rationale:** A cycle that closes three tasks end to end demonstrates more than one that spends two points re-proving covered code. The residual risk is documented, not dropped.
- **Consequences:** Now: 4 of 10 points used; stored invalid dates remain silently excluded from the total (accepted for this cycle). 3 months: the duplicate-id exposure is tracked as TASK-012 so TASK-004 cannot introduce it unnoticed. Reversible: a tactical replan can re-add any pool item.
- **Traces:** derives_from: [TASK-005, RVW-7] → creates TASK-012

### DEC-011 — TASK-004 added to sprint 1; TASK-012 retired as absorbed

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** TASK-004 (ids without `crypto.randomUUID`, 1 pt) joins sprint 1, ordered before TASK-003. TASK-012 is deferred and marked retired: its guard is now an acceptance criterion of TASK-004 rather than a separate task.
- **Context:** Asked which single task to add. TASK-004 is the only pool item that is at once a crash, a data-loss and demonstrable with the same DevTools technique as TASK-003 (`Crypto.prototype.randomUUID = undefined`). Adding it before REQS costs almost nothing, because the same requirements/design/tests cycle will cover it.
- **Options considered:** 1. Add TASK-004 with the uniqueness condition (chosen) · 2. Add TASK-004 + TASK-012 as two tasks · 3. Leave it in the pool for cycle 2 · 4. Add TASK-006 instead (4 findings closed, no demo value)
- **Excluded alternative:** TASK-006 — excluded because it optimises the findings-closed count while changing no behaviour, and tidying tests during demo week carries a real risk of weakening them.
- **Rationale:** TASK-004's existing acceptance criterion already required a unique id, so it covers most of TASK-012; buying both would repeat the TASK-005 mistake (paying twice for one coverage). Sprint stays well under capacity at 5 points.
- **Consequences:** Now: 5 of 10 points; one more crash class closed before the demo. 3 months: two of the three ways an expense can be lost are fixed in one cycle. Reversible: a tactical replan can drop it.
- **Traces:** derives_from: [RVW-6, TASK-012] → retires TASK-012

### DEC-012 — Requirements amended from the REQ-QUALITY pass; REQ-005 verified manually

- **Sprint:** 1
- **Type:** requirement
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** All eight REQ-QUALITY findings were amended into `reqs.md` rather than accepted as risk; REQ-005 (a repository operation) is verified manually and exempt from REQ→TST coverage at DELIVER.
- **Context:** The requirements-analyst pass returned 2 HIGH, 5 MEDIUM and 4 LOW findings on a document the agent had just written and declared coherent. Two of the eight were reasoning errors: a metric contradicting its own out-of-scope fence, and a "never collide" capability that no criterion tested. RVW-103 was the most dangerous: the add flow is read-modify-write, so a naive try/catch fix would have written `[newExpense]` over an unreadable history.
- **Options considered:** 1. Amend all findings before approval (chosen) · 2. Accept HIGH/MEDIUM as documented risk via this DEC · 3. Weaken the unsaved-expense promise · 4. Drop the delete-path and unreadable-store requirements
- **Excluded alternative:** Accepting the findings as risk — excluded because the two HIGHs are internal contradictions, not trade-offs; an unreachable metric and an untested capability cannot be "accepted", only fixed.
- **Rationale:** A requirement that cannot fail for the reason it was written is worse than no requirement: the tests would pass while the defect shipped.
- **Consequences:** Now: REQ-003 covers three failure paths (add write, delete write, write after unreadable store) plus a session-state carrier — TASK-003 is likely 3 points, not 2, and that re-size is a separate Gate at DESIGN. 3 months: no requirement in this cycle is unverifiable. Reversible: the amendments are viewable in the requirement history (status draft → approved).
- **Traces:** derives_from: [RVW-101..RVW-112] → amends REQ-001..005, REQ-101..103

### DEC-013 — Recurring classification added to sprint 1 as a label, not as repetition

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** REQ-006 and TASK-013 (2 pts) add a label-only classification — once-off, daily, weekly, monthly, quarterly, yearly — to the expense model, the add form and the dashboard list. The app does **not** create future expenses from it. REQS was reopened to add it; sprint 1 moves from 5 to 7 of 10 points.
- **Context:** The learner asked, as their first product request, for expenses to be classified as regular (daily/weekly/monthly/quarterly/yearly) or once-off. Two readings were possible: a label on the expense, or an expense that repeats itself. The sentence supports both; a budget tracker's usual motivation for the second is stronger.
- **Options considered:** 1. Capture for cycle 2 · 2. Label-only in this cycle (chosen) · 3. Auto-repeating now · 4. Discuss what it should do first
- **Excluded alternative:** Auto-repeating — excluded because it needs 5+ points against 5 remaining, and its real design questions (when an occurrence materialises, how one is edited, skipped or ended) deserve a cycle of their own rather than the margins of a hardening sprint.
- **Rationale:** The label costs 2 points, fits at 7/10, and satisfies the stated need. The limitation is written into the requirement and the fence so it cannot later be mistaken for a bug.
- **Consequences:** Now: 7 of 10 points; three tasks share `expense.ts` and `Home.tsx`, so the merge order (001 → 013 → 004 → 003) is load-bearing. 3 months: the app records how often an expense recurs but still requires adding each one — a documented limitation with a named successor feature. Reversible: drop TASK-013 and the sprint returns to 5 points.
- **Traces:** derives_from: [REQ-006, TASK-013] → amends REQ-006, PLN-001

### DEC-014 — REQ-006 contract: classification is optional on the draft, tolerant on read

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** `ExpenseDraft.classification` is an **optional** enum field; the form always writes one of six values; `loadExpenses` returns an absent or unknown value exactly as stored and the renderer displays "Once-off".
- **Context:** The second REQ-QUALITY pass (RVW-113..118) showed REQ-006 could not be built as drafted: adding a *required* field to `ExpenseDraft` breaks five typed literals across four test files and `tsc -b`, which is a `npm run build` failure — a Must — while REQ-006 is only a Should. It also showed that coercing in `loadExpenses` would silently rewrite the label on the next add, because the add flow is read-modify-write.
- **Options considered:** 1. Required field + amend all seven sites (analyst's proposal) · 2. Optional field + amend two form assertions (chosen) · 3. Drop REQ-006 from the cycle
- **Excluded alternative:** Required field — excluded because `id?: string` already establishes the precedent (the read guard tolerates absence for the same reason), and because a required field buys no safety the form does not already provide: the form is the only writer and always sends a value.
- **Rationale:** Optional makes backwards compatibility structural instead of procedural: no migration, no rewrite, no broken literals. The tolerance lives in the renderer, where it can be tested as a display rule.
- **Consequences:** Now: two assertions change instead of seven; no `tsc` break. 3 months: a stored row without a classification is a one-off by definition, which is exactly what pre-existing expenses are. Reversible: the field can be made required later, once no pre-change rows exist.
- **Traces:** derives_from: [RVW-113, RVW-114] → amends REQ-006, TASK-013

### DEC-015 — Quality gates added to sprint 1 (REQ-104, TASK-014)

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Sprint 1 gains REQ-104 and TASK-014 (1 pt): coverage floor in the vitest config, a 150 kB gzip payload budget after build, and a runtime-only advisory gate — all failing the build or CI rather than printing.
- **Context:** Asked which non-functional requirements matter, the measurement audit showed the project had three quality signals with no teeth: `test:coverage` prints 98.63 % and would pass at 40 %, nothing bounds the 101.5 kB gzip bundle, and nothing stops a critical runtime advisory.
- **Options considered:** 1. Add all three as a 1-pt config task (chosen) · 2. Add only the coverage floor · 3. Queue them for cycle 2
- **Excluded alternative:** Queueing for cycle 2 — excluded because the gates cost one point now and protect the four fixes being built this cycle; adding them afterwards means the fixes land unguarded.
- **Rationale:** A quality signal that cannot fail is a decoration. The coverage floor is the highest-value of the three because the test suite is the project's main asset and its slow erosion is invisible.
- **Consequences:** Now: 8 of 10 points; ~48 kB of payload headroom. 3 months: a dependency or an untested branch fails loudly instead of accruing quietly. Reversible: three config/CI edits.
- **Traces:** derives_from: [REQ-104, TASK-014] → amends PLN-001

### DEC-016 — Storage failures travel as discriminated Results, not exceptions

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Activity:** /gse:design — resolves OQ-001
- **Options considered:** A. Result types on both functions · B. Exceptions caught at the three call sites · C. Swallow inside storage · D. Shared error-state module
- **Chosen:** A
- **Rationale:** `validateExpense` already returns `{ok:false, field, message} | {ok:true, value}` — Results are the house style, so B would introduce a second paradigm into a 300-line app. REQ-003 AC5 ("nothing written when the store could not be read") is only expressible if the write path can inspect the read's outcome, and the compiler then forces all three call sites. C is excluded outright: it produces green tests and a lying app.
- **Consequence horizon:**
  - **Now:** ~8 existing tests adapt; declared contract change under REQ-102 AC1.
  - **3 months:** every storage call site is checked by `tsc`; a new caller cannot forget.
  - **1 year:** if the app gains a backend, the same shape generalises to async Results.
- **Reversibility:** Medium cost — signatures and tests, no data migration.
- **Review trigger:** if call sites exceed ~6, or async I/O arrives.
- **Traces:** derives_from [OQ-001, REQ-002, REQ-003]; impacts [DES-001, TASK-003]
- **Status:** accepted
- **Decided by:** user

### DEC-017 — An unreadable store replaces both the list and the total

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Activity:** /gse:design — resolves OQ-002
- **Options considered:** A. Warning replaces list and total · B. Warning above an empty list · C. Warning above a total marked unavailable
- **Chosen:** A
- **Rationale:** an empty list beside a warning is still the statement "you have no expenses", which is the false claim REQ-002 exists to prevent. One state, no partial truths.
- **Consequence horizon:**
  - **Now:** the dashboard has three states instead of two.
  - **3 months:** no code path can render a total it did not read.
- **Reversibility:** Low cost — one conditional.
- **Review trigger:** if a cached-read or offline mode is introduced.
- **Traces:** derives_from [OQ-002, REQ-002]; impacts [DES-005, TASK-003]
- **Status:** accepted
- **Decided by:** user

### DEC-018 — The unsaved expense travels in router location state

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Activity:** /gse:design — resolves OQ-004
- **Options considered:** A. Router location state · B. React context provider · C. Module-level store
- **Chosen:** A
- **Rationale:** REQ-003 AC1 needs the row to survive exactly one navigation; AC4 needs it gone after a reload. Location state gives precisely that lifetime with no new file and no global mutable state. C would leak across tests; B adds a provider for one value.
- **Consequence horizon:**
  - **Now:** `Home` merges `location.state.unsaved` into its loaded list.
  - **3 months:** a single well-known carrier; no hidden global.
- **Reversibility:** Low cost — swap the carrier without touching storage.
- **Review trigger:** if a second consumer needs the unsaved expense, or if it must survive a reload.
- **Traces:** derives_from [OQ-004, REQ-003]; impacts [DES-004, DES-005, TASK-003]
- **Status:** accepted — see correction below
- **Correction (2026-12-03, RVW-203):** the rationale claimed location state "dies on reload". It does not: React Router persists it in `history.state.usr` and restores it on initial load. The carrier is therefore validated with the read predicate and stripped after the first render (`navigate('.', { replace: true, state: null })`), so REQ-003 AC4 holds by construction rather than by assumption.
- **Decided by:** user

### DEC-019 — Native `<select>` for the classification control

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Activity:** /gse:design — resolves OQ-005
- **Options considered:** A. Native `<select>` · B. Radio group
- **Chosen:** A
- **Rationale:** the Category field is already a native `<select>`; six options fit one control; keyboard and screen-reader behaviour come for free. Two control idioms in one form would be a needless inconsistency.
- **Consequence horizon:**
  - **Now:** one more field, same pattern.
  - **3 months:** no custom widget to maintain or test for accessibility.
- **Reversibility:** Low cost.
- **Review trigger:** if classifications need descriptions or grouping.
- **Traces:** derives_from [OQ-005, REQ-006]; impacts [DES-003, TASK-013]
- **Status:** accepted
- **Decided by:** user

### DEC-020 — TASK-003 re-sized to 3 points after the design

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Options considered:** 1. Re-size to 3 (chosen) · 2. Keep 2 and absorb the overrun at review
- **Chosen:** 3 points
- **Rationale:** the task carries a contract change (~8 tests adapt), three failure paths (add write, delete write, write-after-failed-read) and a state carrier. Sized at 2 it was "wrap two calls"; that task no longer exists.
- **Consequence horizon:** Now: sprint 8 → 9 of 10. 3 months: the estimate matches the work, so velocity data means something. 1 year: first data point for the sizing model.
- **Reversibility:** Low cost.
- **Review trigger:** at DELIVER, compare planned vs consumed.
- **Traces:** derives_from [DES-004, DES-005, DEC-016]; impacts [TASK-003, PLN-001]
- **Status:** accepted
- **Decided by:** user

### DEC-021 — TASK-014 re-sized to 2 points and made reviewable; the coverage gate ratchets per file on lines

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Options considered:** 1. Re-size to 2 and review it (chosen) · 2. Keep 1 point and split the audit gate into its own task · 3. Defer the gates to cycle 2
- **Chosen:** 2 points, `requires_review: true`
- **Rationale:** RVW-125 — the work is four artefacts (coverage config with include/exclude, bundle script with a budget flag, audit wrapper with offline fixtures, CI steps) plus demonstrating both red paths. `requires_review: false` would ship the artefact that judges every future task without review. RVW-119/120 settled the coverage shape: **per-file, lines at 100 %** — it passes today (every `src/` file is at 100 % lines, including `Home.tsx` whose uncovered *branch* does not affect line coverage), it names the file on failure, and its red path is reachable by deleting a test, which a 95 % global floor could not do with lines already at 100 %. `src/main.tsx` is exempted in writing (bootstrap needs a real `#root`), not silently excluded by an absent `include`.
- **Consequence horizon:** Now: sprint 9 → 10 of 10, at the ceiling. 3 months: a new untested module appears at 0 % and fails the build instead of shrinking the denominator. 1 year: the ratchet survives refactors because it is per file, not an average.
- **Reversibility:** Low cost — three config/CI edits.
- **Review trigger:** if the exemption list exceeds two entries, or a gate reddens without a commit of our own.
- **Traces:** derives_from [RVW-119, RVW-120, RVW-121, RVW-125]; impacts [TASK-014, REQ-104, PLN-001]
- **Status:** accepted
- **Decided by:** user

### DEC-022 — `unreadable` covers unparseable content, not only a throwing read

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Activity:** /gse:design — resolves RVW-201 (security pass, HIGH)
- **Options considered:** A. `'unreadable'` only on a throwing `getItem` (as first designed) · B. `'unreadable'` also for unparseable or non-array content (chosen) · C. Treat a parse failure as empty but refuse the next write · D. Surface "N rows dropped" and allow the add
- **Chosen:** B
- **Rationale:** as designed, a corrupt store parsed to `[]`, the dashboard claimed there was nothing, and the next submit wrote `[newExpense]` over the whole key — irreversible, since there is no backup. `JSON.parse` failing is not an empty store; it is an unknown store. Only a well-formed empty array is the readable-and-empty state. D was rejected because it still permits a rewrite of data the app did not understand.
- **Consequence horizon:**
  - **Now:** REQ-002 AC1 and REQ-003 AC5 amended; the next add is refused while the store is unreadable.
  - **3 months:** a half-written or hand-edited store produces a warning, not a silent wipe.
  - **1 year:** the same rule holds if a backend replaces localStorage.
- **Reversibility:** Low cost.
- **Review trigger:** if an export/import feature lets the user repair a corrupt store deliberately.
- **Traces:** derives_from [RVW-201, REQ-002, REQ-003]; impacts [DES-002, TASK-003]
- **Status:** accepted
- **Decided by:** agent (design correction) — learner informed

### DEC-023 — Security headers and CSP deferred to the first real deployment

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Inform
- **Date:** 2026-12-03
- **Activity:** /gse:design — disposition of RVW-204
- **Options considered:** A. Add CSP + nosniff + Referrer-Policy now (4 lines in the nginx template) · B. Defer with an explicit trigger (chosen)
- **Chosen:** B
- **Rationale:** the design-layer pass found no XSS sink in `src/` (no `innerHTML`, `dangerouslySetInnerHTML`, `eval`; every rendered value is an enum member, a number, or an escaped string), so there is no attack surface for a CSP to bound in this cycle. What CSP would protect — the blast radius of a compromised dependency exfiltrating the store — becomes real when the origin is shared, which is the deployment decision.
- **Consequence horizon:** Now: no change. 3 months: unchanged, the app is local. 1 year: must be added before the app is served from a shared origin, and the trigger is written into the review checklist for that deployment.
- **Reversibility:** Low cost.
- **Review trigger:** first deployment, or the first new runtime dependency.
- **Traces:** derives_from [RVW-204]; impacts [TASK-009 (deployment later)]
- **Status:** accepted
- **Decided by:** agent — learner may promote to Gate

### DEC-024 — The unsaved expense lives in a module-level store, not router state

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Activity:** /gse:preview — supersedes DEC-018
- **Options considered:** A. Router location state (DEC-018, now rejected) · B. Module-level store `src/pending.ts` (chosen) · C. `sessionStorage` · D. React context
- **Chosen:** B
- **Rationale:** RVW-302 showed the chosen carrier had the wrong lifetime: React Router strips location state after one render, so navigating to Add Expense (the most likely next action) destroyed the unsaved expense — while the warning promised it survived until *reload*. A module variable survives in-app navigation and dies on reload, which is exactly REQ-003 AC1/AC4. C would also survive a reload, breaking AC4; D adds a provider for one value and still dies with the component tree.
- **Consequence horizon:** Now: one 15-line module, plus a clear-on-delete rule so a warning never outlives its cause. 3 months: no hidden global — one named function surface. 1 year: if the app gains real persistence, this module disappears with the problem.
- **Reversibility:** Low cost.
- **Review trigger:** if a second consumer needs the unsaved expense, or if reload-survival is ever wanted.
- **Traces:** derives_from [RVW-301, RVW-302, REQ-003]; impacts [DES-004, DES-005, DES-006, TASK-003]; supersedes [DEC-018]
- **Status:** accepted
- **Decided by:** user

### DEC-025 — Warnings are focused on appearance, not merely inserted

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Inform
- **Date:** 2026-12-03
- **Activity:** /gse:preview — disposition of RVW-306
- **Options considered:** A. Keep the paragraph mounted empty and set its text in an effect · B. `tabIndex={-1}` + focus the warning when it appears (chosen) · C. Leave `role="alert"` as-is and accept the gap
- **Chosen:** B
- **Rationale:** a live region announces content inserted into an *existing* region; React mounts the populated paragraph in one commit, so on first load and on the navigation from Add, nothing is announced — the attribute passes while the metric fails. Focusing a status message is legitimate, needs one ref and one effect, and also lands a sighted keyboard user on the text.
- **Consequence horizon:** Now: one ref, one effect. 3 months: REQ-103's metric is true rather than aspirational.
- **Reversibility:** Low cost.
- **Review trigger:** if a toast/notification system replaces the inline warning.
- **Traces:** derives_from [RVW-306, REQ-103]; impacts [DES-005, TASK-003]
- **Status:** accepted
- **Decided by:** agent — learner informed

### DEC-026 — REQ-006 AC7 is produced by TASK-003, not TASK-013

- **Sprint:** 1
- **Type:** scope
- **Tier:** Gate
- **Date:** 2026-12-04
- **Activity:** /gse:produce — TASK-013, before the first test was written
- **Options considered:** A. Split — produce AC1–AC6 now, move AC7 to TASK-003 (chosen) · B. Build `pending.ts` early inside TASK-013, growing it 2 → 3 points · C. Reorder TASK-003 before TASK-013
- **Chosen:** A
- **Rationale:** AC7's Given is "a save that failed … the expense is carried to the dashboard in session state", which requires `pending.ts` — built by TASK-003, scheduled *after* TASK-013. Nothing else in REQ-006 touches the carrier, so six of seven criteria are producible now. Keeping AC7 here would mean either silently dropping it (the failure mode the method exists to prevent) or growing a 2-point task; the carrier's fidelity is testable where the carrier is born.
- **Consequence horizon:** Now: TASK-013 stays 2 points, TASK-003 gains one assertion. 3 months: the carrier's lifetime contract is asserted in one file, next to the code that owns it. 1 year: no change.
- **Reversibility:** Low cost — AC7 moves back with one edit.
- **Review trigger:** if TASK-003 is deferred beyond this sprint, AC7 must follow it into the next.
- **Traces:** derives_from [REQ-006, REQ-003, TASK-013, TASK-003]; impacts [TASK-013, TASK-003, TST-040]
- **Status:** accepted
- **Decided by:** user

### DEC-027 — Three produced branches integrated into main before REVIEW

- **Sprint:** 1
- **Type:** process
- **Tier:** Gate — recorded override of the P11 "unreviewed merge" Hard guardrail
- **Date:** 2026-12-04
- **Activity:** manual git integration, requested by the learner ("integrate")
- **Options considered:** A. Integrate now and run REVIEW on the integrated tree before DELIVER (chosen) · B. Hold every branch and resolve all conflicts at DELIVER · C. Run REVIEW on two of six tasks before merging
- **Chosen:** A
- **Rationale:** TASK-001, TASK-013 and TASK-004 all edit `src/expense.ts`, `src/storage.ts` and `src/pages/Home.tsx`. A rehearsal (`git merge-tree`) showed two conflicting files between TASK-013 and TASK-004 alone, and TASK-003 touches the same three files. Resolving them one at a time with the suite as referee keeps each conflict small and visible; deferring them would compound four tasks into a single resolution at the end of the sprint.
- **Consequence horizon:** Now: three merge commits, four conflict hunks resolved, suite re-run after each merge (44 → 57 → 63 passing). 3 months: `main` carries code that has not been reviewed — the exact risk this guardrail names — mitigated by REVIEW covering the integrated tree before any release. 1 year: if a defect traces to this integration, the merge commits are the bisection points.
- **Reversibility:** Medium — each merge can be reverted with `git revert -m 1`, at the cost of the integration work.
- **Review trigger:** REVIEW must run on `main` before DELIVER. If DELIVER is proposed while REVIEW is still pending, this decision is reopened, not assumed.
- **Traces:** derives_from [TASK-001, TASK-013, TASK-004, P11]; impacts [PLN-001, TASK-003]
- **Status:** accepted
- **Decided by:** user (instruction "integrate"); recorded by agent

### DEC-028 — The storage boundary never writes back a shorter list

- **Sprint:** 1
- **Type:** data-model
- **Tier:** Gate (review finding RVW-326, decision requested at REVIEW)
- **Date:** 2026-12-04
- **Activity:** /gse:review → /gse:fix
- **Options considered:** A. Carry the parsed rows through the read result and append to them on write; the renderable subset is a view (chosen) · B. Treat any unrenderable row as 'unreadable' for the whole store · C. Keep the drop and record the loss
- **Chosen:** A
- **Rationale:** `loadExpenses` filtered out rows it could not render and returned `ok: true`; both writers then rebuilt the key from the filtered list, so a row the guard rejected was deleted by the next add or delete — the RVW-201 defect DEC-022 exists to prevent, one level down. Option B is consistent with DEC-022 but makes one bad row hide the whole history and blocks adding (the add flow refuses to write after a failed read). Option C keeps a known loss. A preserves what cannot be read while keeping the app usable, and adds a visible notice when rows are hidden.
- **Consequence horizon:** Now: `ReadResult` gains `rows` (the parsed array) beside `expenses` (the renderable view); writes append to `rows`; Home filters by reference to delete. 3 months: legacy or future-shaped rows survive round-trips, so a schema change cannot destroy data it does not understand. 1 year: a repair task can surface and migrate the hidden rows — they still exist.
- **Reversibility:** Low cost — the view and the raw array can be collapsed again.
- **Review trigger:** if any code path writes without going through `rows`, or if hidden rows accumulate without a repair path.
- **Traces:** derives_from [RVW-326, RVW-201, REQ-101, REQ-002]; impacts [TASK-003, TST-004, TST-005, TST-041]
- **Status:** accepted
- **Decided by:** user

### DEC-029 — The carrier holds a list of unsaved expenses

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate (RVW-315 / RVW-327, escalated at TASK-003 and decided at REVIEW)
- **Date:** 2026-12-04
- **Options considered:** A. Carry a list — `remember` appends, each row deletable, the warning states the count (chosen) · B. Keep one slot and refuse a second add · C. Keep one slot and state the replacement in the warning
- **Chosen:** A
- **Rationale:** the single slot silently destroyed the first unsaved expense on a second failure, and quota exhaustion — the failure mode that creates a pending expense — is sticky, so the loss was deterministic, not a race. It contradicted the learner's elicited priority ("losing a typed expense is the worse failure"). B is the smallest change but forces a resolution before any further work; C is honest and still loses data.
- **Consequence horizon:** Now: `pending.ts` holds `PendingExpense[]`; Home renders every carried row; deleting one clears only that row and performs no write. 3 months: adding a retry action becomes possible without redesign. 1 year: if the app gains real persistence the carrier disappears with the problem.
- **Reversibility:** Low cost.
- **Review trigger:** if the list is ever flushed on a successful write (retry), revisit the warning copy.
- **Traces:** derives_from [RVW-315, RVW-327, RVW-339, REQ-003]; impacts [TASK-003, TST-026, TST-040, TST-043]
- **Status:** accepted
- **Decided by:** user

### DEC-030 — REQ-103 AC1 is amended: announce, do not steal focus

- **Sprint:** 1
- **Type:** requirement (amendment)
- **Tier:** Gate (RVW-346)
- **Date:** 2026-12-04
- **Options considered:** A. Keep `role="alert"`, drop the focus requirement, focus a stable heading after a deletion and announce removals through a region that stays mounted (chosen) · B. Keep both as written · C. Focus only on user-triggered warnings
- **Chosen:** A
- **Rationale:** an assertive live region and a focus move to the same element commonly produce a double announcement, and when the alert unmounts focus falls to `<body>`, so a keyboard user loses their place — WCAG 4.1.3. The code did exactly what AC1 said; the requirement is the cause, so the requirement changes rather than the code being called wrong.
- **Consequence horizon:** Now: warnings announce through `role="alert"`; removals announce through a persistent polite region; focus moves to the page heading after a delete. 3 months: the pattern is reusable for any future message. 1 year: avoids teaching the wrong accessibility pattern to a learner studying the method.
- **Reversibility:** Low cost (REQ text + three tests).
- **Review trigger:** if a real screen-reader check (M-04) contradicts the reasoning.
- **Traces:** derives_from [RVW-346, REQ-103]; impacts [TASK-003, TST-022, TST-027, TST-031]
- **Status:** accepted
- **Decided by:** user

### DEC-031 — The read guard reuses `isCalendarDate`

- **Sprint:** 2
- **Type:** data-model
- **Tier:** Inform (design-level, affects the whole read path)
- **Date:** 2026-12-04
- **Activity:** /gse:design — TASK-017
- **Options considered:** A. Import `isCalendarDate` from `expense.ts` (chosen) · B. A second regex inside `storage.ts` · C. Validate only on write and accept the read gap
- **Chosen:** A
- **Rationale:** "a date this app can count" must have one definition. B drifts silently: the write path would accept what the read path rejects (or the reverse) and both would stay green. C is the status quo this sprint exists to end.
- **Consequence horizon:** Now: one import, one predicate. 3 months: a date rule change touches one file. 1 year: no divergence to reconcile.
- **Reversibility:** Low cost.
- **Review trigger:** if the read guard needs to tolerate a date the write path refuses, the tolerance belongs in `classificationLabel`-style narrowing, not a second parser.
- **Traces:** derives_from [REQ-007]; impacts [TASK-017, DES-storage]
- **Status:** accepted
- **Decided by:** agent — learner informed

### DEC-032 — A padded legacy row becomes hidden and reported, not rendered and uncounted

- **Sprint:** 2
- **Type:** behavioral
- **Tier:** Gate (visible consequence for existing data)
- **Date:** 2026-12-04
- **Activity:** /gse:design — TASK-017, with REQ-007
- **Options considered:** A. Hidden and reported (chosen) · B. Rendered with a "not counted" marker · C. Rendered as today, uncounted and silent
- **Chosen:** A
- **Rationale:** B leaves a visible row outside the total — the disagreement RVW-106 and REQ-002 AC4 exist to end. C is the silence REQ-007 forbids. A costs the user the sight of the row, which is why the notice exists and why TASK-018 (repair path) is the next step rather than an afterthought.
- **Consequence horizon:** Now: a padded row leaves the list on next load, announced. 3 months: users with such rows have no action until TASK-018 lands — accepted at the scope Gate. 1 year: no migration debt, because nothing was rewritten.
- **Reversibility:** Low cost — the predicate can be relaxed and the notice kept.
- **Review trigger:** if users report a missing expense as "lost", the repair path becomes urgent.
- **Traces:** derives_from [REQ-007, DEC-010, DEC-028]; impacts [TASK-017, TASK-018]
- **Status:** accepted
- **Decided by:** user (OQ-007 at REQS: hide and report)

### DEC-033 — Sprint 2's three branches integrated into main before REVIEW

- **Sprint:** 2
- **Type:** process
- **Tier:** Gate — recorded override of the P11 "unreviewed merge" Hard guardrail (second instance)
- **Date:** 2026-12-04
- **Activity:** manual git integration, requested by the learner ("integrate")
- **Options considered:** A. Integrate now, review the integrated tree before DELIVER (chosen) · B. Hold the branches and review three diffs · C. Open an integration branch and review there
- **Chosen:** A
- **Rationale:** the three branches are disjoint (`src/storage.ts` + tests · `README.md` · `ci.yml` + policy tests), so integration is conflict-free and the merged tree is what REVIEW should read. Same shape as DEC-027.
- **Consequence horizon:** Now: three merges, 139 tests, gates green on the integrated tree. 3 months: `main` carries unreviewed code twice in two sprints — **this is now a pattern, not an exception**, which is the evidence the compound's T4 theme asked for. 1 year: the integration model (branch-only + review-at-end) needs either a plan-text revision or the method's integration branch.
- **Reversibility:** Medium — each merge reverts with `git revert -m 1`.
- **Review trigger:** if a third sprint repeats this, the strategy is wrong and the plan should change, not the record.
- **Traces:** derives_from [DEC-027, TASK-016, TASK-017, TASK-019]; impacts [PLN-002, T-4]
- **Status:** accepted
- **Decided by:** user (instruction "integrate"); recorded by agent

### DEC-034 — DEC-028's review trigger has fired; hidden rows are bounded, and TASK-018 leads sprint 3

- **Sprint:** 2
- **Type:** data-model
- **Tier:** Gate (review finding RVW-357, from the security pass)
- **Date:** 2026-12-04
- **Activity:** /gse:review → /gse:fix
- **Options considered:** A. Record the firing, bound the accumulation, and make TASK-018 the first task of sprint 3 (chosen) · B. Promote TASK-018 into sprint 2 now · C. Leave it — the rows are preserved, so nothing is lost
- **Chosen:** A
- **Rationale:** DEC-028's own trigger reads "if hidden rows accumulate without a repair path". Sprint 2 widened the mechanism (a padded legacy date now hides too) and deferred the repair path at the scope Gate, so the condition is true and nothing recorded it. C is the tempting one and it is wrong in a specific way: the rows are preserved, but they are unreachable, permanent, and still consume the quota whose exhaustion turns every add into a session-only expense. "Nothing is lost" is true and incomplete.
- **Consequence horizon:** Now: TASK-018 is `must` and first in sprint 3's candidate list. 3 months: if sprint 3 slips, the ceiling is the quota — bounded by the fact that only pre-v0.2.1 or hand-edited rows can be hidden. 1 year: no migration debt; nothing was ever rewritten.
- **Reversibility:** Low cost.
- **Review trigger:** if any new path can hide a row this build itself wrote, the bound is void and the repair path becomes urgent.
- **Traces:** derives_from [RVW-357, DEC-028, DEC-032]; impacts [TASK-018]
- **Status:** accepted
- **Decided by:** agent — learner informed (REVIEW finding, no product choice left open)

### DEC-035 — DEC-033's trigger is restored: REVIEW before DELIVER, and the model must be chosen

- **Sprint:** 2
- **Type:** process
- **Tier:** Gate (review finding DA-03)
- **Date:** 2026-12-04
- **Activity:** /gse:review → /gse:fix
- **Options considered:** A. Restore DEC-027's trigger and add a task that settles the integration model (chosen) · B. Declare branch-only + review-at-end to be project policy and stop calling it an override · C. Leave DEC-033 as written
- **Chosen:** A
- **Rationale:** REVIEW found DEC-033 candid in tone and normalising in effect: it was written **after** the merges, it attributes a Hard-guardrail override to a one-word instruction ("integrate") that named an action rather than a trade-off, and it weakened DEC-027's trigger from "REVIEW before DELIVER" to "if a third sprint repeats this". A decision that makes the next repetition cheaper is not a decision, it is a precedent. TASK-021 now owns the actual choice.
- **Consequence horizon:** Now: the DEC-027 condition applies to sprint 2 unchanged — REVIEW ran on `main`, DELIVER may proceed. 3 months: TASK-021 removes the need for a third override. 1 year: no inherited habit of overriding the same guardrail.
- **Reversibility:** Low cost.
- **Review trigger:** a third override without TASK-021 closed is a process failure to be escalated, not recorded.
- **Traces:** derives_from [DA-03, DEC-027, DEC-033]; impacts [TASK-021, PLN-002]
- **Status:** accepted
- **Decided by:** agent — learner informed

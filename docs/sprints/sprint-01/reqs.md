---
gse:
  type: requirement
  sprint: 1
  branch: main                           # branch-only strategy (DEC-008) — no integration branch
  elicitation_summary: >-
    Learner's decision, in their words: "Keep it, warn clearly." Asked what should happen when a
    save fails (storage full or blocked), the learner chose to keep the expense visible and warn,
    rather than refuse the entry — "losing a typed expense is the worse failure". Agent
    reformulation: the cycle makes the three ways an expense can be lost (padded date, failed
    write, missing id generator) behave predictably and visibly, and gets the repository onto the
    learner's own GitHub. Quality expectations surfaced: honesty (a warning must be true), data
    integrity (nothing accepted may vanish from the total), and no regression of the existing 41
    tests.
  traces:
    derives_from: [PLN-001]
    decided_by: [DEC-008, DEC-009, DEC-010, DEC-011]
  status: approved
  created: "2026-12-03"
  updated: "2026-12-03"
---

# Requirements — Sprint 1

> ID convention: REQ-001..REQ-099 functional, REQ-101..REQ-199 non-functional.

## Scope of this cycle

Six tasks, six functional requirements, four quality requirements.

| Task | Requirements |
|---|---|
| TASK-001 trim the date | REQ-001 |
| TASK-003 survive a storage failure | REQ-002 (read), REQ-003 (write) |
| TASK-004 ids without `crypto.randomUUID` | REQ-004 |
| TASK-009 point the repo at the learner's GitHub | REQ-005 |
| TASK-013 classify an expense as regular or once-off | REQ-006 |
| TASK-014 enforce the quality gates | REQ-104 |
| cross-cutting | REQ-101, REQ-102, REQ-103 |

## Out of scope — deliberate, not forgotten

This fence exists so the cycle cannot quietly grow. Anything here needs a new decision.

- **Repairing dates stored badly before this fix.** Declined at planning: TASK-001 stays on the
  write path. A padded date written by an older build is still excluded from the total.
- **Form-side calendar validation** (TASK-002). The date field is `type="date"`; the browser
  cannot produce `2026-13-45`.
- **Duplicate-id migration of existing data.** TASK-012 retired; uniqueness is now a condition at
  creation (REQ-004).
- **Error page for unknown paths** (TASK-007) — an `errorElement` does not catch a throw inside a
  submit handler, so it does not serve this cycle's purpose.
- **Dependency upgrades** (TASK-008) and **deployment** — both out, on the record (DEC-007).
- **Recurring expenses that create themselves.** REQ-006 classifies — it does not repeat. A
  monthly expense is still added by hand each month. Auto-generation needs its own design
  (when it materialises, how one occurrence is edited or skipped) and is deferred to cycle 2.
- **Any visual design work.** The app stays unstyled this cycle.
- **Second-tab concurrent writers.** The add flow is read-modify-write, so two tabs can overwrite
  each other's list. Out of scope this cycle: the app is single-user, single-tab by assumption
  (RVW-112).

## Functional Requirements

### REQ-001 — A date is stored exactly as it was submitted

- **Type:** functional
- **Actor:** the person adding an expense
- **Capability:** store the date without surrounding whitespace
- **Rationale:** `validateExpense` checks `input.date.trim()` but returns the untrimmed string, so
  `" 2026-11-10 "` is stored and then silently excluded from the total by `date.slice(0, 7)`.
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `validateExpense` receives `" 2026-11-10 "` as the date, when it returns `ok`, then
     `value.date === "2026-11-10"`.
  2. Given an expense whose date came from a padded input, when it is stored, then the stored
     `date` has no leading or trailing whitespace.
  3. Given that stored expense falls in the displayed month, when the dashboard renders, then its
     amount is included in the total (42.50 € for one Food expense of 42.5).
- **Traces:** derives_from (TASK-001) | tested_by (TST-001, TST-020, TST-021, TST-042)

### REQ-002 — An unreadable store is reported, in the list and in the total

- **Type:** functional
- **Actor:** the person opening the dashboard
- **Capability:** see that saved expenses could not be read
- **Rationale:** `loadExpenses` calls `localStorage.getItem` unguarded; a blocked or failing store
  produces a blank screen or a crash, and "No expenses yet" would be a false statement about the
  user's data. A `0.00 €` total made the same false claim (RVW-105).
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `localStorage.getItem` throws, **or** the stored value cannot be parsed into a list
     (malformed JSON, or JSON that is not an array), when the dashboard renders, then it displays
     "Could not read your saved expenses. Nothing has been deleted. Reloading may help." and does
     **not** display "No expenses yet". The second sentence is true by REQ-003 AC5 and tells the
     user their data is not gone. A parse
     failure is not an empty store — treating it as one lets the next add overwrite the history.
  2. Given the same condition, then the page still renders and no uncaught exception escapes.
  3. Given the store reads successfully and contains nothing, then "No expenses yet" and
     `0.00 €` are shown exactly as before.
  4. Given the store cannot be read, then no monthly total is rendered, or it is labelled
     unavailable; `0.00 €` appears only in AC3's readable-and-empty case.
- **Traces:** derives_from (TASK-003) | tested_by (TST-004, TST-005, TST-009, TST-022, TST-023, TST-024, TST-025)

### REQ-003 — A failed save keeps the expense, says so, and never overwrites what it could not read

- **Type:** functional
- **Actor:** the person adding or deleting an expense
- **Capability:** keep the expense in the session when storage refuses the write, be told plainly
  that it was not saved, and never write over data that could not be read first
- **Rationale:** `saveExpenses` throws straight out of the submit handler, so the expense is lost
  and the page breaks. The learner chose "keep it, warn clearly". Three failure paths must be
  covered, not one: the add write, the delete write, and the write that follows an unreadable
  store (which would otherwise replace the whole history — RVW-103, RVW-106).
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `localStorage.setItem` throws, when the user submits 42.5 / Food / today, then the app
     returns to the dashboard showing the expense **carried in session state** (not re-read from
     storage), **marked "Not saved" at the front of the row**, and the message
     "Not saved — this expense is not stored. It will be lost if you reload." The marker is text,
     not colour or icon alone (REQ-103), and the alert disappears when the unsaved row is deleted.
  2. Given that message is shown, then it is exposed as `role="alert"` and carries text (never
     colour alone).
  3. Given `setItem` succeeds, when the user submits, then no warning is present.
  4. Given a failed save followed by a reload, then the expense is absent — the warning's claim is
     literally true.
  5. Given the store could not be read (REQ-002, **including unparseable content**), when the user
     submits, then **nothing is written to storage** — no stored row is replaced — and the warning
     reads exactly: *"Not saved — your saved expenses could not be read, so nothing was written. This
     expense is kept for this session only."* (The sentence is pinned here at delivery — RVW-324.)
  6. Given `setItem` throws during a confirmed delete, then the row stays in the list and a
     warning reads "Not deleted — the browser refused to store the change.
  7. Given two stored rows that share an id, when the user deletes one, then **exactly one** row
     is removed and the total drops once — deletion targets one row, never every row with that id.
- **Traces:** derives_from (TASK-003) | tested_by (TST-026, TST-027, TST-028, TST-029, TST-030, TST-031, TST-032, TST-043)

### REQ-004 — Ids are generated without `crypto.randomUUID`, and never collide

- **Type:** functional
- **Actor:** the person adding an expense
- **Capability:** add an expense on a page where `crypto.randomUUID` is unavailable, without two
  stored expenses ever sharing an id — in this session or a later one
- **Rationale:** `crypto.randomUUID` requires a secure context; over plain HTTP or older Safari it
  is `undefined` and submit throws. A timestamp or a per-mount counter would satisfy the add and
  still collide after a reload, and `Home.handleDelete` removes **every** row matching an id.
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `crypto.randomUUID` is `undefined`, when the user submits a valid expense, then exactly
     one row is stored, carrying a non-empty string `id`.
  2. Given the same condition, when two expenses are added one after another, then their ids
     differ.
  3. Given two stored expenses with different ids, when one is deleted, then exactly one row
     disappears and the total drops by exactly that amount.
  4. Given `crypto.getRandomValues` and `Date.now` stubbed to return the same value on every call,
     and the store already holding rows, when the module is re-imported (`vi.resetModules`) and a
     further expense is added, then the new id differs from every stored id. This is only
     satisfiable if generation consults the existing ids, so the contract is
     `makeId(existing: readonly string[]): string`, not a bare clock read.
- **Metric:** rows in storage sharing an id — target 0.
- **Traces:** derives_from (TASK-004) | tested_by (TST-006, TST-007, TST-033, TST-034, TST-054)

### REQ-005 — The work reaches the learner's own repository

- **Type:** functional
- **Actor:** the learner, and the trainer reading the repository
- **Capability:** push from `main` to `fs-dlh/calcapp`
- **Rationale:** `main` tracks `nicolasguelfi/calcapp-starter`, which the learner cannot push to;
  41 commits exist only on one disk.
- **Priority:** Must (note: this is a config-type requirement, verified manually — see
  Verification below)
- **Verification:** manually — `git push`, `git remote -v`, and a fresh clone (AC1–AC3). Exempt
  from REQ→TST coverage as an `artefact_type: config` requirement; DELIVER reads this field
  (RVW-108).
- **Acceptance Criteria:**
  1. Given `main` tracks `fs-dlh/calcapp`, when `git push` runs from `main`, then it exits 0 and
     the remote shows the commit `chore: install GSE-One`.
  2. Given `origin` still points at the course starter, when the learner pushes, then no push is
     attempted to `origin`.
  3. Given a fresh clone of `fs-dlh/calcapp`, when `npm ci` then `npm run test:run` runs, then
     the whole suite passes — 41 tests when this was written, **120 after sprint 1** — so the pushed
     repository is complete, not just present.
- **Traces:** derives_from (TASK-009) | tested_by (M-01, M-02, M-03 — manual, RVW-108)

### REQ-006 — An expense is classified as regular or once-off

- **Type:** functional
- **Actor:** the person adding an expense, and the person reading the dashboard
- **Capability:** say whether an expense is once-off or regular, and — if regular — over which
  period (daily, weekly, monthly, quarterly, yearly), and see that classification in the list
- **Rationale:** the largest entries in a budget are recurring (rent, insurance, subscriptions)
  and are currently indistinguishable from one-off spending. **This is classification only:** the
  app does not create future expenses from it (see Out of scope).

**Contract change (declared, per REQ-102 AC1):**

- `ExpenseDraft` gains `classification?: Classification` — **optional**, for the same reason `id`
  is optional today: rows written before the field existed must be readable, and the read side is
  the looser contract by design (`tests/storage.test.ts:65`).
- `ExpenseInput` gains `classification?: string`.
- `ExpenseForm` initialises its state to `"once-off"`, so **the form is always the writer** and
  always sends one of the six.
- `validateExpense` passes a present, valid value through; it does **not** invent a default when
  the value is absent.
- **Two** pre-existing assertions change: `tests/ExpenseForm.test.tsx` (`onAdd` called with
  exactly `{amount, category, date}`) must now include `classification: "once-off"`. This is
  REQ-102 AC1's one permitted contract change, and each amended commit message names REQ-006.
- `src/storage.ts`'s comment ("the read guard mirrors the write contract") must be amended: the
  guard **tolerates** an absent or unknown classification rather than rejecting the row.

- **Priority:** Should
- **Acceptance Criteria:**
  1. Given the add form, when the user submits without touching the new control, then the row
     emitted to `onAdd` and stored carries `classification: "once-off"` — the default set by the
     form's state, not by `validateExpense`.
  2. Given the user selects "Monthly", when they submit 42.5 / Food / today, then the stored row
     carries `classification: "monthly"`.
  3. Given a value that is present and not one of the six, when `validateExpense` is called
     directly, then it rejects it — tested by direct call, because the form's `<select>` cannot
     produce a seventh value (the same site as `category: "Rent"` in
     `tests/expense.test.ts:42`).
  4. Given a stored row whose `classification` is absent, or present but not one of the six, when
     the dashboard renders, then the row **appears in the list rendered as "Once-off"**, and
     `loadExpenses()` returns it with its `classification` field **exactly as stored** — no
     coercion, no rewrite. A subsequent add must neither drop it nor change that field. Losing an
     expense — or silently rewriting its label — over a classification is forbidden (REQ-101).
  5. Given an expense of any classification, when its date falls in the displayed month, then it
     contributes to the total exactly as before — classification never changes the arithmetic.
  6. Given the dashboard list, then each row shows its classification in words, capitalised, the
     same six words the form offers: Once-off, Daily, Weekly, Monthly, Quarterly, Yearly — never
     by colour or icon alone (REQ-103). The form carries the helper line "For labelling only —
     CalcApp does not create future expenses." directly under the control, so the words cannot be
     read as a schedule.
  7. Given a save that failed (REQ-003 AC1), when the expense is carried to the dashboard in
     session state, then the row shows **the classification the user chose**, not the default —
     the carrier preserves the object shape whether or not the write succeeded.
- **Traces:** derives_from (TASK-013) | tested_by (TST-002, TST-003, TST-008, TST-035..TST-040)

## Non-Functional Requirements

### REQ-101 — Data integrity: nothing this build accepts is silently excluded

- **Type:** non-functional
- **Metric:** expenses saved through **this build's add flow** that are missing from the list, or
  from the total of the month they fall in. Rows written by an earlier build whose date carries
  surrounding whitespace are excluded from this metric by DEC-010 (see Out of scope) — without
  that scope, the target is unreachable by design (RVW-101).
- **Target:** zero
- **Measurement:** a table-driven test asserts, for each accepted expense, that it appears in the
  rendered list and — when its date falls in the displayed month — contributes to the total, with
  a frozen clock (`vi.setSystemTime`). Single tab, no concurrent writer (see Out of scope).
- **Priority:** Must
- **Acceptance Criteria:**
  1. Every expense saved through the add flow appears in the dashboard list.
  2. Every such expense dated in the current month is included in the total shown.
- **Traces:** derives_from (TASK-001, TASK-003) | tested_by (TST-041, TST-042, TST-044)

### REQ-102 — No regression, no weakened tests

- **Type:** non-functional
- **Metric:** pre-existing test assertions preserved; lint and coverage state
- **Baseline at sprint start:** 41 tests, 98.63 % statements / 97.56 % branches / 100 % lines,
  sole gap `Home.tsx:21` (tracked as TASK-011).
- **Target:** all 41 pre-existing tests still present and passing; no uncovered line or branch
  **new to this sprint**; the baseline above not lowered. Any movement is named in the review.
- **Measurement:** `npm run test:run`, `npm run test:coverage`, `npm run lint`, plus a diff of
  `tests/` inspected at review. **"Not weakened"** means: a pre-existing assertion may change only
  where a requirement above explicitly changes the contract, and the commit message must say why.
- **Priority:** Must
- **Acceptance Criteria:**
  1. No pre-existing test is deleted or has an assertion removed without a matching requirement.
  2. `npm run lint` exits 0.
  3. `npm run test:coverage` exits 0, i.e. **REQ-104's thresholds hold**. The recorded baseline
     (98.63 / 97.56 / 100 / 100) is the reference value, not a second gate: a deliberate drop is a
     DEC- that lowers the threshold, named in the review.
  4. `npm run build` exits 0 when no REQ-104 gate is tripped — it runs `tsc -b`, which type-checks
     `tests/` through `tsconfig.test.json`. Vitest transpiles without type-checking, so this is
     the only AC that notices a required-field change breaking a typed literal. Raising a REQ-104
     budget is itself a DEC-.
- **Traces:** derives_from (TASK-003, TASK-004, TASK-013) | tested_by (TST-050, TST-056)

### REQ-103 — Warnings are announced, not merely coloured

- **Type:** non-functional
- **Metric:** assistive-technology announcement of every new warning
- **Target:** every new warning is reachable as `role="alert"` with text content
- **Measurement:** Testing Library `getByRole('alert')` in the tests for REQ-002 and REQ-003 (the region
  is persistent; its *text* changes), and `getByText('Monthly')` within the REQ-006 list-row test (a
  text label, not an alert).
- **Priority:** Must
- **Acceptance Criteria:**
  1. Each new warning is announced: the `role="alert"` region is **mounted once and persists**, and
     the warning appears as a change to its text — a region created already-populated is not
     announced, so a freshly mounted paragraph would not meet this metric. The region **must not take
     focus**: an assertive live region that is also focused is commonly announced twice, and when it
     unmounts focus falls to the page body. A removal is announced through a polite region that also
     stays mounted, and focus moves to the page heading instead of the body.
     *Amended 2026-12-04 by DEC-030, after REVIEW (RVW-346): the original criterion required focus on
     the warning itself. The code did what the requirement said; the requirement was the defect.*
  2. No requirement in this cycle signals state by colour alone.
- **Traces:** derives_from (TASK-003) | tested_by (TST-008, TST-022, TST-023, TST-026, TST-027, TST-031, TST-039)

### REQ-104 — The quality gates are enforced, not merely displayed

- **Type:** non-functional (maintainability / payload / supply chain)
- **Metric:** three gates that currently exist only as information
- **Target:**
  - **(a) Coverage, per file.** `coverage.include: ['src/**/*.{ts,tsx}']` so a module no test
    imports still appears at 0 %; `exclude: notYourCode + 'src/main.tsx'` (the bootstrap needs a
    real `#root`; exempted in writing, not silently). `thresholds: { perFile: true, lines: 100 }`.
    A line gate at 100 % passes today (every `src/` file is at 100 % lines) and fails the moment a
    test is deleted — which a 95 % floor could not do with lines already at 100 %.
  - **(b) Payload.** The **sum of gzip sizes** (`zlib.gzipSync(buf, { level: 9 })`) of every `.js`
    emitted under `dist/assets/` by one `vite build` ≤ **150,000 bytes** (decimal). CSS and HTML are
    not bounded. A `BUNDLE_BUDGET` env var overrides the budget so the red path is observable.
    Today: one chunk, 101,361 B gzip.
  - **(c) Runtime advisories.** A wrapper (`scripts/audit-runtime.mjs`) runs
    `npm audit --omit=dev --json` and exits 1 **only** for `high` or `critical` in the production
    tree. It exits 0 with a warning when the registry is unreachable — an unreachable database is
    not a finding. Dev-only advisories stay tolerated (DEC-007). A weekly scheduled run surfaces
    new advisories without reddening a feature commit.
- **Measurement:** (a) observed by `npm run test:coverage` via `vite.config.ts`; (b)
  `scripts/check-bundle-size.mjs`, chained inside `npm run build` after `vite build`; (c) its own
  CI step. CI runs all three; `npm run build` runs (b) only. `npm run lint` also covers the new
  scripts.
- **Depends on:** REQ-005 — the CI observation point (AC4) only exists once `main` pushes to
  `fs-dlh/calcapp` and Actions fires there.
- **Priority:** Should
- **Acceptance Criteria:**
  1. Given the tree as it stands, when `npm run test:coverage` runs, then it exits 0. Given a test
     covering a line is removed, then it exits non-zero and names the file and the metric — no
     exemption list grows silently outside this requirement.
  2. Given a build whose summed JS exceeds the budget, when `npm run build` runs, then it exits
     non-zero and prints every file with its size. `BUNDLE_BUDGET=100000 npm run build` proves the
     path today.
  3. Given a captured audit fixture containing one high production advisory, when the wrapper runs
     on it, then it exits 1 and names the package. Given a fixture whose worst severity is
     moderate, or an unreachable registry, then it exits 0.
  4. Given a push to `main` on `fs-dlh/calcapp`, when the workflow completes, then its log shows
     the three gate steps and the run is red if any failed.
- **Traces:** derives_from (TASK-014) | tested_by (TST-050, TST-051, TST-052, TST-053)

## Traceability Matrix

| Req ID  | Design | Tests | Status |
|---------|--------|-------|--------|
| REQ-001 | §2 expense.ts | TST-001, TST-020, TST-021, TST-042 | approved |
| REQ-002 | §2 storage.ts | TST-004, TST-005, TST-009, TST-022, TST-023, TST-024, TST-025 | approved |
| REQ-003 | §2 AddExpense / pending / Home | TST-026, TST-027, TST-028, TST-029, TST-030, TST-031, TST-032, TST-043 | approved |
| REQ-004 | §2 AddExpense | TST-006, TST-007, TST-033, TST-034, TST-054 | approved |
| REQ-005 | §2 configuration | manual M-01..M-03 (RVW-108 exemption) | approved |
| REQ-006 | §2 expense / ExpenseForm / Home | TST-002, TST-003, TST-008, TST-035..TST-040 | approved |
| REQ-101 | §2 all | TST-041, TST-042, TST-044 | approved |
| REQ-102 | §2 all | TST-050, TST-056 | approved |
| REQ-103 | §2 Home | TST-008, TST-022, TST-023, TST-026, TST-027, TST-031, TST-039 | approved |
| REQ-104 | §2 configuration | TST-050, TST-051, TST-052, TST-053 | approved |

## Quality Coverage Matrix

_ISO 25010-inspired checklist (Step 7)._

| Quality Dimension | Covered? | Requirements | Gaps / Deferred |
|-------------------|----------|--------------|-----------------|
| Functionality | yes | REQ-001..006 | All six user-facing behaviours of this cycle are named; repetition is fenced out by decision, not omission. |
| Performance | partial | REQ-104 | Bundle size only — JavaScript, gzip, 150 kB. No latency or throughput target is meaningful (no server, synchronous `localStorage`, tens of rows); CSS and HTML are not bounded. |
| Security | partial | REQ-104 | No accounts, no network, no server. The only gated exposure is a runtime dependency advisory; dev-only advisories accepted by DEC-007. |
| Reliability | yes | REQ-002, REQ-003, REQ-101 | Failure paths covered on both read and write; recovery is "warn and continue". |
| Usability | yes | REQ-003, REQ-103 | Warning wording pinned; announced to assistive tech. |
| Maintainability | yes | REQ-102, REQ-104 | No weakened tests; lint, coverage floor and build type-check all enforced by CI. |
| Accessibility | partial | REQ-103 | Only `role="alert"` is required this cycle; full WCAG target deliberately not claimed. |
| Compatibility | partial | REQ-004 | The insecure-context case is covered; no browser matrix is defined or claimed. |

## Open Questions

_Consumed by the activity-entry scan; resolution fields stay empty until resolved._

- **OQ-001** — How does a storage failure travel from `storage.ts` to the UI: a `Result` type
  returned by `loadExpenses`/`saveExpenses`, or exceptions caught at the three call sites?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-002
  - resolved_at: "2026-12-03"
  - resolved_in: DESIGN
  - answer: "Discriminated Result types on both functions: loadExpenses returns {ok, expenses} | {ok:false, error:'unreadable'}; saveExpenses returns {ok} | {ok:false, error:'unwritable'}. Same shape as the existing ValidationResult; the compiler forces all three call sites."
  - answered_by: user
  - confidence: high
  - traces: []

- **OQ-002** — When the store cannot be read, what replaces the list **and the total**: a warning
  above an empty list, a warning above an unavailable total, or a warning replacing both?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-002
  - resolved_at: "2026-12-03"
  - resolved_in: DESIGN
  - answer: "The warning replaces both the list and the total. An empty list beside a warning is still the claim 'you have no expenses'."
  - answered_by: user
  - confidence: high
  - traces: []

- **OQ-003** — Must generated ids stay unique across sessions (after a reload), or is uniqueness
  within a session enough?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-004
  - resolved_at: "2026-12-03"
  - resolved_in: REQS
  - answer: "Unique across sessions. REQ-004 AC4 makes it testable; a timestamp or per-mount
    counter is therefore not an acceptable fallback."
  - answered_by: user
  - confidence: high
  - traces: [REQ-004]

- **OQ-005** — How is the classification control presented — a native `<select>` with six options,
  or radio buttons? Accessibility and the existing form's layout both bear on it.
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-006
  - resolved_at: "2026-12-03"
  - resolved_in: DESIGN
  - answer: "Native <select> with six options, matching the Category control."
  - answered_by: user
  - confidence: high
  - traces: [REQ-006]

- **OQ-006** — Backward compatibility: treat an absent classification as `once-off` at read time,
  or migrate existing rows with a one-off write?
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-006
  - resolved_at: "2026-12-03"
  - resolved_in: REQS
  - answer: "Neither migration nor coercion. `loadExpenses` returns the row untouched and the
    renderer displays 'Once-off' for an absent or unknown value — because the add flow is
    read-modify-write, any rewrite in `loadExpenses` would permanently destroy the label on the
    next add."
  - answered_by: agent
  - confidence: high
  - traces: [REQ-006, REQ-003]

- **OQ-004** — Where does an unsaved expense live between the add page and the dashboard? The
  dashboard re-reads storage on mount, so the row must be carried in session state (router state,
  context, or a module store) for REQ-003 AC1 to hold.
  - resolves_in: DESIGN
  - impact: architectural
  - status: resolved
  - raised_at: REQ-003
  - resolved_at: "2026-12-03"
  - resolved_in: DESIGN
  - answer: "React Router location state: navigate('/', { state: { unsaved, warning } }), read with useLocation(). Survives exactly one navigation, dies on reload as REQ-003 AC4 requires."
  - answered_by: user
  - confidence: high
  - traces: [REQ-003]

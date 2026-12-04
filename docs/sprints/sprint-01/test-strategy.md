---
gse:
  type: test
  sprint: 1
  branch: main                           # branch-only strategy (DEC-008)
  status: draft                          # approved by learner after the plain-language summary
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-001]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-101, REQ-102, REQ-103, REQ-104]
    decided_by: [DEC-016, DEC-017, DEC-022, DEC-024, DEC-025]
---

# Test Definitions — Sprint 1

> Test ID convention: `TST-NNN`. **The literal string `TST-NNN` must appear in the test file**
> (comment, `it()` title or docstring) — that is what the deterministic declaration/implementation
> cross-check greps for. Every TST below is *declared, not yet implemented*: this sprint is run
> `atdd`, so each one is written and seen failing inside its own task before the code that makes it
> pass. The TST-COVERAGE cross-check is therefore expected to be red until PRODUCE closes, and says
> nothing about the quality of this document.
>
> One TST per scenario. A TST may validate more than one REQ where a single test is the honest
> proof of both (e.g. the alert text and its announcement).

## Test Strategy

> **Revised 2026-12-04 after the TST-SPEC review** (RVW-311…RVW-325, `review.md`). Eleven findings
> were applied here: the two HIGH added the announcement assertions to the read-failure and
> delete-failure warnings (RVW-311) and the carrier's navigation-survival test TST-043 (RVW-312);
> TST-020/021 were re-seamed where the real date control cannot produce a padded value (RVW-313).
> Two are deliberately **not** settled here: RVW-315 (what a second failed add does) is a Gate on
> TASK-003, and RVW-324 (pin AC5's copy) is deferred to DELIVER. RVW-320 (39 declared / 0
> implemented) is the expected state under `atdd` and is re-checked at REVIEW.

- **Domain:** web (browser-only SPA: React 19, React Router 7, `localStorage`, no server, no network)
- **Pyramid target:** Unit 14 % · Integration 69 % · Acceptance 12 % · Policy 5 % · E2E 0 % — 6 unit /
  29 integration / 5 acceptance / 2 policy, **42 TSTs**. Integration-heavy by design: the arithmetic
  is trivial and already tested; this cycle's risk is at the *seam* between a storage result and a
  component that must not lie about it. Two corrections after the TST-SPEC review (RVW-321): the four
  REQ-104 gates are **acceptance** tests that happen to run as scripts, not policy tests; and only the
  six unit tests reach no browser API — the storage tests are seam tests and are counted as
  integration. E2E is zero for a stated reason (`Alternative considered`).
- **Coverage target:** per-file **lines 100 %** once TASK-014 lands its gate; until then the
  recorded baseline (98.63 % statements / 97.56 % branches / 100 % lines) is the floor, and no
  uncovered line or branch **new to this sprint** is accepted. Branch coverage is reported, not
  gated (design §9: `Home.tsx`'s unreadable-id branch would block day one).
- **Framework:** Vitest 4 + Testing Library + jsdom (`@vitest/coverage-v8`), npm scripts already
  wired: `test:run`, `test:coverage`, `lint`, `build`.
- **Rationale:**
  1. **Domain.** Everything this app does is input → validation → `localStorage` → render, inside
     one browser origin. jsdom exercises all of it. A browser harness would re-prove the same
     three seams at minutes-per-run instead of seconds.
  2. **Risk.** The three must-fix defects (RVW-3 padded date, RVW-5 unguarded storage, RVW-6
     `crypto.randomUUID`) are all *silent data loss*: the app looks fine while dropping an
     expense. Seven of ten requirements describe failure paths you cannot reach by clicking —
     a full or blocked `localStorage`, unparseable JSON, a missing browser API — so the test must
     force the failure. That makes these tests the only evidence that the fix exists.
  3. **Must-REQ priority and exact text.** REQ-002 and REQ-003 pin user-facing wording sentence by
     sentence, and REQ-003 AC4 requires that the warning's claim be *literally* true (the expense
     is gone after reload). Only a test can hold that line; REQ-102 forbids weakening it later.
- **Alternative considered:** **Full E2E with Playwright** (a real browser driving the two routes).
  *Now:* +2 points (dependency, config, fixtures) at a 10/10-point ceiling — it would displace a
  must-fix defect; and `visual.enabled` is false, so no baseline images exist. *3 months:* a second
  copy of the truth that must be updated with every UI change, and the slower of the two suites
  becomes the one people skip. *1 year:* genuine value only once there is a deployed origin to
  smoke-test (REQ-104 AC4 depends on REQ-005) or a flow jsdom cannot reach — there is none today.
  Revisit at first deployment, not before.
- **Revisit when:** the app gains a network call, a third route with async data, or any
  security-sensitive module (auth, PII, payment); coverage falls under the per-file gate; the
  bundle gate headroom (48 kB) is breached by a new dependency; or deployment goes live.
- **CI:** every push and pull request to `fs-dlh/calcapp` runs `npm ci` → `npm run lint` →
  `npm run test:coverage` → `npm run build` (the last now containing the payload gate), plus the
  runtime-advisory wrapper as its own step; a weekly scheduled run repeats the advisory check only.
  Unit, integration and policy all run in that one job — they take seconds. **This CI is inert
  until TASK-009 lands**: `origin` is the course starter, so no push fires Actions today.

### Execution mode: red → green, per task

`testing.strategy: auto` resolves to **atdd** for every task here, because each code task traces a
REQ with Given/When/Then criteria. Per task: write the TST first, run it, **show it failing**,
commit (`test: …`), then write the code that makes it pass (`feat:` / `fix:`), then refactor. No
test is ever weakened to make it pass — REQ-102 AC1 permits an existing assertion to change only
where a requirement in this document explicitly changes the contract, and the commit must say why.

## Contract changes this strategy forces on existing tests

Three pre-existing tests change, and each is named in a requirement — REQ-102 AC1's condition:

| Existing test | Why it must change | Authority |
|---|---|---|
| `tests/storage.test.ts:27` "returns an empty list when the stored JSON is corrupt" | Corrupt JSON is now **unreadable**, not empty — treating it as empty is what let the next add overwrite history (`DEC-022`, RVW-201) | REQ-002 AC1 |
| `tests/ExpenseForm.test.tsx:14` "calls onAdd once with exactly the entered values" | The draft now carries `classification: "once-off"` by default | REQ-006 AC1 (the one permitted contract change) |
| `tests/storage.test.ts` write helpers | Both storage functions return discriminated `Result`s instead of throwing | REQ-003 AC5, DEC-016 |

Everything else in the 41-test suite stays as it is. `tests/storage.test.ts:44` and `:65` are kept
and remain the read-tolerance contract.

## Unit and boundary tests — `expense.ts` and `storage.ts`

> TST-001, 002, 006, 007, 008 and 010 are **unit** (no browser API). TST-003, 004, 005 and 009
> cross the `localStorage` boundary and are counted as **integration** — the same reason the pyramid
> above says 6 unit, not 10 (RVW-321). They are kept in this section for reading order.

### TST-001 — a padded date is returned trimmed

- **Validates:** REQ-001 AC1 · **Component:** `validateExpense` · **Level:** unit
- **Given** the date `" 2026-11-10 "` · **When** `validateExpense` returns `ok` · **Then**
  `value.date === "2026-11-10"` — not merely *checked* trimmed.
- **Edge cases:** tab and newline padding; a date already clean is returned unchanged.
- **Board:** new assertion in `tests/expense.test.ts`.

### TST-002 — the classification vocabulary is closed

- **Validates:** REQ-006 AC3 · **Component:** `validateExpense` · **Level:** unit
- **Given** a value present and not one of the six · **When** `validateExpense` is called directly ·
- **Then** it returns `ok: false` with `field: 'classification'`.
- **Edge cases:** all six accepted; `""` and `"Monthly"` (wrong case) rejected; an absent value is
  **not** rejected (the read side tolerates it, the form always writes one).
- **Board:** direct call, same site as the `category: "Rent"` case (`tests/expense.test.ts:42`).

### TST-003 — `loadExpenses` returns the classification exactly as stored

- **Validates:** REQ-006 AC4 · **Component:** `loadExpenses` · **Level:** integration (seam)
- **Given** a stored row with `classification` absent, and one with `"fortnightly"` ·
- **When** `loadExpenses()` runs · **Then** both rows are returned with the field **exactly as
  stored** — no default written, no coercion. Rewriting here would destroy the label on the next
  add, because the add flow is read-modify-write.
- **Board:** extends `tests/storage.test.ts`.

### TST-004 — a throwing read is `unreadable`, not empty

- **Validates:** REQ-002 AC1 (first condition) · **Component:** `loadExpenses` · **Level:** integration (seam)
- **Given** `localStorage.getItem` throws · **When** `loadExpenses()` runs · **Then**
  `{ ok: false, error: 'unreadable' }`, and it does not throw.
- **Board:** extends `tests/storage.test.ts`.

### TST-005 — unparseable content is `unreadable`, not empty

- **Validates:** REQ-002 AC1 (second condition), DEC-022 · **Component:** `loadExpenses` · **Level:** integration (seam)
- **Given** the stored value is malformed JSON, or parses to a non-array (`{}`, `42`, `"hello"`) ·
- **When** `loadExpenses()` runs · **Then** `{ ok: false, error: 'unreadable' }`.
- **Replaces:** `tests/storage.test.ts:27`, which asserts the old (dangerous) behaviour.
- **Edge cases:** a JSON array of rows that are all invalid stays `ok: true, []` (the guard's job,
  already covered at `:44`); only an unreadable *container* is `unreadable`.

### TST-006 — a generated id never collides with a stored id

- **Validates:** REQ-004 AC4 · **Component:** `makeId(existing)` · **Level:** unit
- **Given** `crypto.getRandomValues` and `Date.now` stubbed to return the same value on every call,
  and a store already holding rows · **When** the module is re-imported (`vi.resetModules`) and a
  further id is generated · **Then** the new id differs from every stored id.
- **Why it is stated this way:** it is satisfiable only if generation consults the existing ids —
  the contract is `makeId(existing: readonly string[])`, not a bare clock read (RVW-202).
- **Board:** new `tests/id.test.ts` (or `storage.test.ts` if `makeId` lives there).

### TST-007 — an id exists without `crypto.randomUUID`

- **Validates:** REQ-004 AC1 (unit half) · **Component:** `makeId` · **Level:** unit
- **Given** `crypto.randomUUID` is `undefined` · **When** `makeId([])` runs · **Then** it returns a
  non-empty string and does not throw.
- **Edge cases:** `crypto` absent entirely (older Safari); `getRandomValues` also absent — the
  function must still produce an id, not crash.

### TST-008 — the display label is a total function

- **Validates:** REQ-006 AC4, AC6, REQ-103 AC2 · **Component:** `classificationLabel` · **Level:** unit
- **Given** any input — the six values, `undefined`, `null`, `42`, `"fortnightly"` · **When**
  `classificationLabel` is called · **Then** it returns one of the six capitalised words and never
  throws; everything absent or unknown maps to `"Once-off"`.
- **Why:** tolerance lives here, in one place, rather than in the renderer and the reader both.

### TST-009 — an empty-but-readable store is still a success

- **Validates:** REQ-002 AC3 · **Component:** `loadExpenses` · **Level:** integration (seam)
- **Given** nothing was ever stored, or an empty array was stored · **When** `loadExpenses()` runs ·
- **Then** `{ ok: true, expenses: [] }` — the `0.00 €` state must remain reachable, and must remain
  distinguishable from `unreadable`.
- **Board:** keeps `tests/storage.test.ts:16` and `:23` honest after the contract change.

### TST-010 — the amount rule is stated, not inherited

- **Verifies:** design §4 (`validateExpense` amount branch), protected by REQ-102 AC1 · **Component:** `validateExpense` · **Level:** unit
- **Given** the amounts `0`, `-0.01`, `-1`, `NaN`, `Infinity`, `-Infinity`, `'abc'` · **When**
  `validateExpense` is called · **Then** each is rejected with `field: 'amount'` and nothing is
  returned as a value.
- **Why it exists:** no requirement names an amount boundary, so the rule currently lives only in an
  inherited test (`tests/expense.test.ts:28`, which covers `0`, `-1`, `'abc'`). Naming it is what
  lets REQ-102 AC1's "no assertion removed" rule enforce it.
- **Not pinned — recorded instead:** the code accepts any finite positive amount, and `formatAmount`
  renders `1e21` as `1e+21 €` (`toFixed` switches to exponential notation at 1e21). No requirement
  bounds the amount, so this is an open observation (OQ-007 in Notes), not a test inventing a rule.

## Integration Tests — components and seams (Testing Library + jsdom)

### TST-020 — the add flow stores the value `validateExpense` trimmed

- **Validates:** REQ-001 AC2 · **Components:** `ExpenseForm.onAdd` → `AddExpense` → `storage` · **Level:** integration
- **Given** the form's `onAdd` callback is invoked with `{amount: 42.5, category: 'Food', date: ' 2026-11-10 '}` — the shape a padded date would take · **When** `AddExpense` handles it · **Then** the stored row's `date` is `"2026-11-10"`.
- **Why at the callback and not through the control (RVW-313):** `<input type="date">` sanitises a
  non-conforming value to `""` — measured on this repo's jsdom 26.1.0; the same HTML
  value-sanitisation algorithm applies in browsers. A padded date is therefore unreachable *through
  the control*, while remaining reachable through `validateExpense`, which is where the defect is.
  AC2's claim is about what is **stored**, so the seam is the honest level. Confidence: Verified for
  jsdom, Moderate for real browsers — confirmed once at M-04.
- **Board:** extends `tests/AddExpense.test.tsx`.

### TST-021 — a trimmed date is counted in the total, a padded one is excluded

- **Validates:** REQ-001 AC3, DEC-010 · **Components:** `storage` → `Home`, `money.monthTotal` · **Level:** integration
- **Given** a cleanly stored expense of 42.5 dated in the displayed month · **When** the dashboard
  renders with a frozen clock · **Then** `42,50 €` is in the total. **Given** a row stored with a
  padded date (reachable only from an older build) · **then** it is excluded — DEC-010's accepted
  exclusion, asserted rather than left implicit.
- **Why both halves:** the second half is why TASK-001 is write-path-only. Without it the test would
  claim a repair this sprint does not implement.
- **Board:** extends `tests/Home.test.tsx:26`, plus one `monthTotal` case.

### TST-022 — a throwing read is reported, and the page still renders

- **Validates:** REQ-002 AC1, AC2 · **Component:** `Home` · **Level:** integration
- **Given** `localStorage.getItem` throws · **When** the dashboard renders · **Then** it shows
  *"Could not read your saved expenses. Nothing has been deleted. Reloading may help."*, does
  **not** show "No expenses yet", and no uncaught exception escapes.
- **Edge cases:** each of the three sentences asserted separately — the middle one is the claim that
  nothing was deleted, and it is only true because of REQ-003 AC5.
- **Announcement (RVW-311):** the message is inside `getByRole('alert')`, that element **holds focus**
  (`document.activeElement`), and it carries `tabIndex={-1}`. REQ-103 AC1 applies to *each* new
  warning, and this is the most consequential one in the sprint — a plain `<p>` must fail.

### TST-023 — an unparseable store looks the same to the user

- **Validates:** REQ-002 AC1 · **Components:** `storage` → `Home` · **Level:** integration
- **Given** stored content that is malformed JSON, and separately a JSON object that is not an array ·
- **When** the dashboard renders · **Then** the same message as TST-022 appears — a parse failure is
  not an empty store (RVW-201) — with the same announcement assertions (role, focus, `tabIndex`).

### TST-024 — readable and empty keeps saying "No expenses yet"

- **Validates:** REQ-002 AC3 · **Component:** `Home` · **Level:** integration
- **Given** a readable, empty store · **When** the dashboard renders · **Then** "No expenses yet"
  and `0,00 €` appear exactly as before.
- **Board:** keeps `tests/Home.test.tsx:47` — do not weaken it while adding TST-022.

### TST-025 — an unreadable store claims no total

- **Validates:** REQ-002 AC4 · **Component:** `Home` · **Level:** integration
- **Given** the store cannot be read · **When** the dashboard renders · **Then** **no total element
  and no `Total:` label** are rendered, and `0,00 €` appears nowhere — it may appear only in
  TST-024's readable-and-empty case.
- **Why (RVW-317):** the earlier wording allowed a "labelled unavailable" total, which DEC-017 and
  the preview both rejected — a dimmed `0.00 €` is still a readable claim. A disjunction in a test
  cannot localise a defect; this asserts the decision.

### TST-026 — a refused write keeps the expense and says so

- **Validates:** REQ-003 AC1 · **Components:** `AddExpense` → `pending` → `Home` · **Level:** integration
- **Given** `localStorage.setItem` throws · **When** the user submits 42.5 / Food / today · **Then**
  the dashboard shows the expense carried in session state (not re-read from storage), marked
  **"Not saved" at the front of the row**, with *"Not saved — this expense is not stored. It will be
  lost if you reload."*; and deleting that row removes the alert.
- **Edge cases:** the marker is text, not colour or icon alone (REQ-103); the row is first in the list.
- **Deleting the carried row (RVW-314):** a row that was never stored is removed **without any
  write**, so it clears both the row and its alert. TST-031's "the row stays" governs rows that
  exist in storage — the two are not in conflict once that is said.
- **Open — deliberately not pinned (RVW-315):** what a *second* failed add does to the first unsaved
  expense (single slot vs. a list) is a product decision, not a test detail. It is a Gate before
  TASK-003; no assertion is written until it is decided.

### TST-027 — the warning is announced, not merely inserted

- **Validates:** REQ-003 AC2, REQ-103 AC1 · **Component:** `Home` · **Level:** integration
- **Given** the failed-save warning has just appeared · **When** the component has mounted · **Then**
  it is inside an element with `role="alert"`, has text content, and **holds focus**
  (`tabIndex={-1}`, focused on appearance).
- **Why:** a live region mounted already-populated is not announced — the attribute alone does not
  meet REQ-103's metric (DEC-025).

### TST-028 — a successful save shows no warning

- **Validates:** REQ-003 AC3 · **Components:** `AddExpense` → `Home` · **Level:** integration
- **Given** `setItem` succeeds · **When** the user submits · **Then** no warning is present
  (`queryByRole('alert')` is null) and the row is not marked.

### TST-029 — after a reload the expense really is gone

- **Validates:** REQ-003 AC4 · **Components:** `pending` → `Home` · **Level:** integration
- **Given** a failed save, then a simulated reload (module reset, components remounted, storage
  re-read) · **When** the dashboard renders · **Then** the expense is absent.
- **Why:** this is the assertion that makes the warning's claim literally true, and it is the one a
  router-state carrier failed at first design (DEC-024).
- **What "reload" means here (RVW-322):** a fresh module graph. To make the discrimination real, also
  assert that **neither `localStorage` nor `sessionStorage` holds the carried expense** before and
  after — otherwise a storage-backed carrier would pass this test too.

### TST-030 — nothing is written after a failed read

- **Validates:** REQ-003 AC5 · **Components:** `AddExpense` → `storage` · **Level:** integration
- **Given** the store could not be read (throwing **or** unparseable) · **When** the user submits
  a valid expense · **Then** `setItem` is **never called** — the stored value is byte-identical —
  and the warning says the expense is kept for this session only.
- **Why:** the write is read-modify-write; writing `[newExpense]` over an unreadable history is the
  RVW-201 data-loss path.

### TST-031 — a refused delete keeps the row and says so

- **Validates:** REQ-003 AC6, REQ-103 AC1 · **Component:** `Home` · **Level:** integration
- **Given** `setItem` throws during a confirmed delete · **When** the deletion is confirmed · **Then**
  the row stays in the list and storage is unchanged; the warning is inside `getByRole('alert')`,
  holds focus, carries `tabIndex={-1}` (RVW-311), and reads
  *"Not deleted — the browser refused to store the change."*
- **Scope (RVW-314):** this governs rows that **exist in storage**. A carried, never-stored row is
  removed without a write (TST-026).

### TST-032 — duplicate ids delete exactly one row

- **Validates:** REQ-003 AC7 · **Component:** `Home` · **Level:** integration
- **Given** two stored rows that share an id · **When** the user deletes one · **Then** exactly one
  row disappears and the total drops once.
- **Why:** deletion targets one row (by position), not every row matching an id (RVW-202).

### TST-033 — the add flow works with no `crypto.randomUUID`, twice over

- **Validates:** REQ-004 AC1, AC2 · **Components:** `AddExpense` → `storage` · **Level:** integration
- **Given** `crypto.randomUUID` is `undefined` · **When** one valid expense is submitted · **Then**
  exactly one row is stored with a non-empty string id; **when** a second is submitted · **then**
  the two ids differ.
- **And at flow level (RVW-316):** with `getRandomValues` and `Date.now` frozen **and rows already
  stored**, submitting through the form must produce an id that differs from every stored id —
  proving `AddExpense` passes the existing ids to `makeId`, not `makeId([])`. TST-006 alone would
  stay green with that caller bug.

### TST-034 — different ids delete independently

- **Validates:** REQ-004 AC3 · **Component:** `Home` · **Level:** integration
- **Given** two stored expenses with different ids · **When** one is deleted · **Then** exactly one
  row disappears and the total drops by exactly that amount.

### TST-035 — an untouched form writes "once-off"

- **Validates:** REQ-006 AC1 · **Component:** `ExpenseForm` · **Level:** integration
- **Given** the add form · **When** the user submits without touching the new control · **Then** the
  draft handed to `onAdd` **and** the stored row carry `classification: "once-off"` — a default set
  by the form's state, not by `validateExpense`.
- **Board:** amends `tests/ExpenseForm.test.tsx:14` (the declared contract change).

### TST-036 — a chosen classification is stored

- **Validates:** REQ-006 AC2 · **Components:** `ExpenseForm` → `AddExpense` · **Level:** integration
- **Given** the user selects "Monthly" · **When** they submit 42.5 / Food / today · **Then** the
  stored row carries `classification: "monthly"`.

### TST-037 — an old row is displayed, never rewritten

- **Validates:** REQ-006 AC4 · **Components:** `storage` → `Home` · **Level:** integration
- **Given** a stored row whose `classification` is absent, and one whose value is unknown · **When**
  the dashboard renders · **Then** both rows appear rendered as "Once-off"; **when** another expense
  is added · **then** neither row is dropped and neither stored value changed.
- **Why:** losing an expense — or silently rewriting its label — over a classification is forbidden
  (REQ-101).

### TST-038 — classification never touches the arithmetic

- **Validates:** REQ-006 AC5 · **Component:** `Home` · **Level:** integration
- **Given** an expense of any of the six classifications, dated in the displayed month · **When** the
  dashboard renders · **Then** the total is identical to the same expense stored as once-off.

### TST-039 — every row says its classification in words

- **Validates:** REQ-006 AC6, REQ-103 AC2 · **Components:** `ExpenseForm`, `Home` · **Level:** integration
- **Given** rows of each classification · **When** the list renders · **Then** each row shows its
  word, capitalised, from the same six the form offers — never colour or icon alone; and the form
  carries *"For labelling only — CalcApp does not create future expenses."* directly under the
  control.

### TST-040 — the carrier keeps the chosen classification

- **Validates:** REQ-006 AC7 · **Components:** `AddExpense` → `pending` → `Home` · **Level:** integration
- **Given** a save that failed (REQ-003 AC1) · **When** the carried expense renders · **Then** the
  row shows the classification the user chose, not the default — the carrier preserves the object
  shape whether or not the write succeeded.

### TST-041 — nothing accepted is missing from the list

- **Validates:** REQ-101 AC1 · **Components:** `ExpenseForm` → `AddExpense` → `Home` · **Level:** integration
- **Given** a table of accepted expenses (padded date, once-off, monthly, no-`randomUUID` id) ·
- **When** each is saved through the add flow and the dashboard renders · **Then** each appears in
  the list.
- **Why table-driven:** the failure mode is "some combination silently vanishes", so the table is
  the test — not one happy path.

### TST-042 — nothing accepted is missing from the total

- **Validates:** REQ-101 AC2, REQ-001 AC3 · **Component:** `Home` · **Level:** integration
- **Given** the same table, dates inside and outside the displayed month, frozen clock
  (`vi.setSystemTime`) · **When** the dashboard renders · **Then** exactly the in-month rows
  contribute, and the total equals their sum.

### TST-043 — the unsaved row survives in-app navigation (the RVW-302 regression)

- **Validates:** REQ-003 AC1 · **Components:** `pending` → `AddExpense` → `Home` · **Level:** integration
- **Given** `setItem` throws and an expense is carried to the dashboard · **When** the user navigates
  to `/add` and back to `/` · **Then** both the row and its warning are still present.
- **Why (RVW-312):** this is the exact path DEC-024 was chosen for. A router-state carrier — the
  implementation RVW-302 rejected — passes TST-026, TST-029 and TST-040, and fails **only** here.
- **Board:** `createMemoryRouter` over the real routes, in `tests/AddExpense.test.tsx`.

### TST-044 — 1,000 stored rows render and total correctly

- **Validates:** REQ-101 AC1, AC2 at scale (not speed) · **Components:** `storage` → `Home`, `money` · **Level:** integration
- **Given** 1,000 stored rows, a frozen clock and a known subset dated in the displayed month ·
  **When** the dashboard renders · **Then** the list holds 1,000 rows with unique keys and the total
  equals the sum of that subset.
- **What it is not:** a performance budget. Wall-clock timing in jsdom measures the test runner, not
  the browser; a threshold here would be a flaky failure dressed as evidence. The performance
  question (render cost, the O(n) copy on every add) stays open — see Notes.
- **Why it exists:** the requirements assert "tens of rows" as an assumption. This converts an
  assumption into a checked limit.

## Acceptance and Policy Tests — static, no runtime

> **Reclassified after the TST-SPEC review (RVW-321).** TST-050..053 and TST-056 are the acceptance
> criteria of REQ-104 and REQ-102 — they are *behaviour of the build*, and they happen to run as
> scripts. Only TST-054 and TST-055 are **policy** tests in the spec's sense: structural rules
> derived from `design.md` and DEC- entries. Policy is therefore 2/42 = 5 %, inside the 5–15 % band.

### TST-050 — the coverage gate is enforced, per file

- **Validates:** REQ-104 AC1, REQ-102 AC1 · **Tool:** `vitest --coverage` thresholds in `vite.config.ts` · **Level:** acceptance
- **Given** the tree as it stands · **When** `npm run test:coverage` runs · **Then** exit 0; **when**
  a test covering a line is removed · **then** exit non-zero and the output names the file and the
  metric. No exemption list grows silently outside REQ-104.
- **Evidence (RVW-323):** both invocations quoted in the commit body, with the named file and metric —
  an unrecorded manual demonstration is not evidence that the gate is enforced.
- **And the suite cannot shrink silently (RVW-319):** a checked-in baseline of the 41 pre-existing
  test titles is compared at run time; a removed title fails the gate even if per-file coverage
  happens to stay at 100 %. This is the mechanical half of REQ-102 AC1.

### TST-051 — the payload gate fails loudly

- **Validates:** REQ-104 AC2 · **Tool:** `scripts/check-bundle-size.mjs` chained after `vite build` · **Level:** acceptance
- **Given** the current build (101,361 B gzip) · **When** `npm run build` runs · **Then** exit 0;
  **when** `BUNDLE_BUDGET=100000 npm run build` runs · **then** exit non-zero and every file is
  printed with its size. Both paths quoted in the commit body.
- **Boundary:** exactly 150,000 B passes and 150,001 B fails — the budget is compared with `≤`, so the
  equality case is asserted rather than assumed.

### TST-052 — the advisory gate reads the production tree only

- **Validates:** REQ-104 AC3 · **Tool:** `scripts/audit-runtime.mjs` on captured fixtures · **Level:** acceptance
- **Given** a fixture with one **high** production advisory · **Then** exit 1, naming the package;
  **given** one **critical** production advisory · **then** exit 1 (RVW-318 — the wrapper must not
  handle only `high`); **given** a **dev-only high** advisory · **then** exit 0 (DEC-007 tolerates it,
  and `--omit=dev` is what makes that true); **given** a fixture whose worst severity is moderate ·
  **then** exit 0; **given** an unreachable registry · **then** exit 0 with a warning (an unreachable
  database is not a finding).

### TST-053 — CI runs the three gates and goes red

- **Validates:** REQ-104 AC4 · **Tool:** `.github/workflows/ci.yml` · **Level:** acceptance
- **Given** a push to `main` on `fs-dlh/calcapp` · **When** the workflow completes · **Then** its
  log shows the coverage, payload and advisory steps, and the run is red if any failed.
- **Blocked by:** TASK-009 — no push reaches `fs-dlh/calcapp` until the remote is switched.

### TST-054 — nothing calls `crypto.randomUUID` directly

- **Validates:** REQ-004 (guarantee) · **Tool:** `eslint` `no-restricted-properties` on `src/**` · **Level:** policy
- **Given** any file under `src/` · **When** lint runs · **Then** a direct `crypto.randomUUID()` call
  fails with a message pointing at `makeId` — the fallback cannot be quietly re-introduced.

### TST-055 — the dependency graph stays acyclic and points inward

- **Validates:** design §4 (dependency graph), DEC-016 · **Tool:** ~20-line Node scan (no new
  dependency) · **Level:** policy
- **Given** the import statements of `src/` · **When** the scan runs · **Then** `expense.ts` imports
  no storage, page or router module; no page is imported by a module; and the graph has no cycle.
- **Why:** the design's acyclicity is currently an assertion in a document. This is the cheapest way
  to stop it becoming folklore.

### TST-056 — lint and type-check the whole tree

- **Validates:** REQ-102 AC2, AC4 · **Tool:** `npm run lint` and `npm run build` (`tsc -b`) · **Level:** acceptance
- **Given** the tree · **When** `npm run lint` runs · **Then** exit 0; **when** `npm run build` runs ·
  **then** exit 0 — it type-checks `tests/` through `tsconfig.test.json`, which is the only check
  that notices a required-field change breaking a typed literal in a test.

## Manual verification — REQ-005 (config type, exempt from TST coverage)

RVW-108 exempts `artefact_type: config` requirements from REQ→TST coverage; DELIVER reads the
requirement's `Verification` field instead. Four checks, run by hand at DELIVER:

| # | Check | Pass condition |
|---|---|---|
| M-01 | `git push` from `main` with the upstream set to `fs-dlh/calcapp` | exits 0; the remote shows the GSE-One install commit |
| M-02 | `git remote -v` and a push attempt | `origin` still points at the course starter; nothing is pushed there |
| M-03 | fresh clone of `fs-dlh/calcapp` → `npm ci` → `npm run test:run` | 41 tests pass — the repo is complete, not merely present |
| M-04 | **real browser**, DevTools → Application → Storage blocked for the origin, then add an expense | the "Not saved" row appears, its message is announced, a reload removes it — the only check that exercises the real `localStorage` and a real `role="alert"` (RVW-325). Also confirms the date control's sanitisation (RVW-313, Moderate confidence) |

## Test Data

| Dataset | Purpose | Location |
|---|---|---|
| `empty` / `one-row` / `two-rows` expense lists | the baseline for every list and total assertion | inline fixtures, `tests/` |
| `corrupt-json`, `non-array-json`, `throwing-getItem` | the three unreadable-store shapes (TST-004, 005, 022, 023, 030) | inline, `vi.spyOn(Storage.prototype, …)` |
| `duplicate-ids` | one-row deletion (TST-032) | inline |
| `classification: absent / "fortnightly"` | backward compatibility (TST-003, 037) | inline |
| frozen clock (`vi.setSystemTime`) | month-total determinism (TST-021, 042) | `tests/setup.ts` helper |
| `1,000 rows` | scale correctness, not speed (TST-044) | generated inline |
| amount table `0 / -0.01 / -1 / NaN / Infinity / -Infinity` | the stated amount rule (TST-010) | inline |
| `audit-high.json` / `audit-critical.json` / `audit-dev-high.json` / `audit-moderate.json` / unreachable registry | advisory gate red and green paths, incl. the two branches RVW-318 found missing (TST-052) | `tests/fixtures/audit/` |
| `BUNDLE_BUDGET` at 150000 and 100000 | payload gate boundary and red path (TST-051) | env var, no fixture |

## Coverage Map

| Req | Unit | Integration (incl. seam) | Acceptance / Policy / manual | Risk |
|---|---|---|---|---|
| REQ-001 | TST-001 | TST-020, TST-021, TST-042 | — | high (RVW-3, silent loss) |
| REQ-002 | — | TST-004, TST-005, TST-009, TST-022, TST-023, TST-024, TST-025 | — | high (RVW-201) |
| REQ-003 | — | TST-026, TST-027, TST-028, TST-029, TST-030, TST-031, TST-032, **TST-043** | — | high (three failure paths) |
| REQ-004 | TST-006, TST-007 | TST-033, TST-034 | TST-054 | high (RVW-202) |
| REQ-005 | — | — | **M-01, M-02, M-03** | medium (manual by design) |
| REQ-006 | TST-002, TST-008 | TST-003, TST-035, TST-036, TST-037, TST-038, TST-039, TST-040 | — | medium (contract change) |
| REQ-101 | — | TST-041, TST-042, **TST-044** | — | high (metric: zero) |
| REQ-102 | — | — | TST-050, TST-056 + review diff of `tests/` | high (no weakening) |
| REQ-103 | TST-008 | TST-022, TST-023, TST-026, TST-027, TST-031, TST-039 | — | medium (announcement) |
| REQ-104 | — | — | TST-050, TST-051, TST-052, TST-053 | medium (three gates) |
| *no REQ — amount rule* | **TST-010** | — | — | low, protected by REQ-102 AC1 |

**Requirement coverage:** 10/10 REQs have at least one check — **42 TSTs plus 4 manual checks**. Every
`must` REQ (001, 002, 003, 004, 005, 101, 102, 103) has a dedicated one. REQ-005 is manual by the
recorded exemption, not by omission. `tested_by` in `reqs.md` is backfilled from this table (RVW-319),
so the dashboard's requirements-coverage figure is no longer 0 %.

## Notes

- **No new dependency.** Every check above runs on Vitest, Testing Library, `eslint` and Node's own
  `zlib` — the 10-point sprint ceiling and the 150 kB payload budget both argue against adding a
  browser harness or an architecture library for two policy checks.
- **`TST-NNN` in the test file is load-bearing.** Without it the deterministic cross-check reports
  the declared test as unimplemented; with it, the mapping needs no bookkeeping.
- **OQ-007 — the amount has no upper bound.** `validateExpense` accepts any finite positive amount,
  and `formatAmount` switches to exponential notation at 1e21 (`1e+21 €`). No requirement bounds it;
  this is recorded, not tested, because inventing a limit in a test would be a requirement change
  wearing a test's clothes. Resolves in REQS, cycle 2 — or immediately if you want the bound now.
- **OQ-008 — 1,000 rows proves correctness, not speed.** TST-044 checks the list and the total at
  1,000 rows. It says nothing about render cost, and nothing here measures the O(n) copy on every
  add. At ~100 B per row, 1,000 rows ≈ 100 kB against a ~5 MB `localStorage` ceiling (estimate), so
  quota is not the near-term risk — but no performance target exists, and jsdom could not measure one
  honestly. Trigger: first real deployment, or a user with a genuinely long history.
- **The one gap this strategy cannot close:** browser behaviour that jsdom does not implement
  (real `localStorage` quota errors, focus announcements by a real screen reader, `crypto` on plain
  HTTP, the date input's value sanitisation). M-04 is the compensating manual check; the revisit
  trigger names "first deployment" for the rest.
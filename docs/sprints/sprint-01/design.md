---
gse:
  type: design
  sprint: 1
  branch: main                           # branch-only strategy (DEC-008)
  status: approved
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [PLN-001]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-101, REQ-102, REQ-103, REQ-104]
    tested_by: []
    decided_by: [DEC-016, DEC-017, DEC-018, DEC-019]
---

# Design — Sprint 1

> Status: **approved** (2026-12-03). The four architecture decisions were accepted by the learner,
> the security pass has been folded in, and DEC-024 supersedes DEC-018 after the UX pass.

## 1. Scope

Six tasks, ten requirements. Two of the tasks are configuration rather than code (REQ-005 repo
wiring, REQ-104 CI gates) and need no component.

The existing architecture is kept: four modules and two pages, no new runtime dependency, no new
top-level directory. The cycle changes **contracts**, not structure.

## 2. Component decomposition

### `expense.ts` — domain model and validation

- **Responsibility:** define the expense shape and the closed vocabularies (categories,
  classifications); validate user input; render display labels.
- **Dependencies:** none.
- **Dependents:** `storage.ts`, `ExpenseForm.tsx`, `Home.tsx`, `AddExpense.tsx`.
- **Requirements:** REQ-001, REQ-006.
- **Change:** gains `CLASSIFICATIONS`, `Classification`, `classificationLabel()`; `validateExpense`
  passes a present, valid `classification` through and trims the date.

### `storage.ts` — persistence boundary

- **Responsibility:** read and write the list; own the tolerance policy; **never throw to callers**.
- **Dependencies:** `expense.ts` (category vocabulary only).
- **Dependents:** `AddExpense.tsx`, `Home.tsx`.
- **Requirements:** REQ-002, REQ-003, REQ-101.
- **Change:** both functions return discriminated results; the read guard tolerates an absent or
  unknown `classification` and the misleading comment on line 11 is replaced.

### `ExpenseForm.tsx` — form

- **Responsibility:** collect and validate input; emit a draft. Knows nothing about storage.
- **Dependencies:** `expense.ts`.
- **Requirements:** REQ-001, REQ-006.
- **Change:** adds the classification `<select>`; state initialises to `"once-off"`.

### `AddExpense.tsx` — add flow

- **Responsibility:** build the id, perform read-modify-write, and — on failure — carry the expense
  to the dashboard with a warning instead of losing it.
- **Dependencies:** `storage.ts`, `expense.ts`, React Router.
- **Requirements:** REQ-003 (AC1, AC5, AC7), REQ-004.
- **Change:** result-aware; generates the id without `crypto.randomUUID`; never writes when the read
  failed.

### `Home.tsx` — dashboard

- **Responsibility:** render the list and the month total; merge a carried unsaved expense; refuse
  to show a total it could not read; survive a failed delete.
- **Dependencies:** `storage.ts`, `expense.ts`, `money.ts`, React Router.
- **Requirements:** REQ-001, REQ-002, REQ-003 (AC4, AC6), REQ-006 (AC4, AC6), REQ-101.
- **Change:** result-aware read with three states (readable / unreadable / readable-and-empty);
  merges `location.state`; delete failure warns instead of throwing.

### `pending.ts` — unsaved-expense carrier

- **Responsibility:** hold at most one expense that could not be written, for the life of the page.
- **Dependencies:** `expense.ts` (type only).
- **Dependents:** `AddExpense.tsx` (writes), `Home.tsx` (reads, clears on delete).
- **Requirements:** REQ-003.
- **Why a module and not router state:** REQ-003 AC1 needs the row to survive returning to the dashboard; AC4 needs it gone after a reload. A module variable has exactly that lifetime. Router state survives *one render*, which is the wrong lifetime (RVW-302).

### Configuration (no component)

- **REQ-005** — repository remote and upstream tracking.
- **REQ-104** — coverage floor in `vite.config.ts`, payload budget after build, runtime-advisory
  gate in CI.

## 3. Shared State

| Name | Scope | Mechanism | Rationale | Traces |
|---|---|---|---|---|
| `unsaved expense` | `AddExpense` → `Home` | **Module-level store** `src/pending.ts` (`remember(e)`, `read()`, `clear()`), validated with the read predicate before render | Survives in-app navigation — the likely next action is adding a second expense — and dies on reload, which is what the warning promises. **Supersedes DEC-018:** router location state was stripped after one render, so the row vanished on navigation while the message blamed reload (RVW-302). | REQ-003 |
| `storage readability` | `Home` (read), `AddExpense` (pre-write) | **not shared** — each derives it from its own `Result` | No consistency is required between pages: the dashboard's failed read and the add page's failed read are separate attempts. Sharing it would imply a global health flag nobody reads. | REQ-002, REQ-003 |

No shared state identified beyond the carrier above; the exclusion is written down so it is a
decision rather than an omission.

## 4. Interface contracts

```ts
// expense.ts
const CLASSIFICATIONS = ['once-off','daily','weekly','monthly','quarterly','yearly'] as const
type Classification = (typeof CLASSIFICATIONS)[number]

type ExpenseDraft = { amount: number; category: Category; date: string; classification?: Classification }
type Expense      = ExpenseDraft & { id?: string }

validateExpense(input: ExpenseInput): ValidationResult
  // errors: { ok:false, field: 'amount'|'category'|'date'|'classification', message }
  // invariants: returns the date trimmed; never invents a classification

classificationLabel(value: unknown): string
  // total function: any input maps to one of the six display words, default "Once-off"
  // never throws — this is where tolerance lives

// storage.ts
type ReadResult  = { ok: true; expenses: StoredExpense[] } | { ok: false; error: 'unreadable' }
type WriteResult = { ok: true }                            | { ok: false; error: 'unwritable' }

// The read shape states what is true: classification is a string, because the guard
// tolerates a value it never validated. Narrowing happens in classificationLabel().
type StoredExpense = ExpenseDraft & { id?: string; classification?: string }

loadExpenses(): ReadResult
  // errors: 'unreadable' when getItem throws, WHEN THE VALUE DOES NOT PARSE, or when the parsed
  //         value is not an array. A parse failure is NOT an empty store — treating it as one
  //         lets the next add overwrite the history (RVW-201).
  // invariants: never throws; returns stored rows untouched (no coercion, no rewrite);
  //             every returned row is renderable by Home (the RVW-1 contract);
  //             a write is attempted ONLY after ok: true

makeId(existing: readonly string[]): string
  // random/time component plus a collision check against `existing` and the in-memory
  // candidate, retrying on a hit. A bare clock or counter cannot satisfy REQ-004 AC4.

handleDelete(index: number): void
  // deletion targets ONE row, not every row sharing an id; list keyed by `${id}-${index}`

saveExpenses(list: readonly ExpenseDraft[]): WriteResult
  // errors: 'unwritable' when setItem throws
  // invariants: never throws; on failure the stored value is unchanged
```

**Dependency graph** — acyclic, dependencies point toward the stable end:

```
ExpenseForm ──► expense ◄── storage ◄── AddExpense ──► storage
    │                                       │
    └──────────► (draft) ──────────► Home ──┴──► money
                                       └──► router (location state)
```

## 5. Architecture decisions

| ID | Decision | Why |
|---|---|---|
| DEC-016 | Discriminated `Result` types on both storage functions | The house style already (`ValidationResult`); the compiler forces all three call sites; REQ-003 AC5 (*never write after a failed read*) is only expressible if the write path can see the read's outcome |
| DEC-017 | An unreadable store replaces both list and total | An empty list under a warning still claims "no expenses"; REQ-002 AC4 forbids the `0.00 €` |
| DEC-018 | The unsaved expense travels in router location state | Zero new files; survives exactly one navigation and dies on reload, which is REQ-003 AC4's requirement |
| DEC-019 | Native `<select>` for classification | Matches the Category control; keyboard and screen-reader support free |
| DEC-022 | `'unreadable'` covers unparseable content, not only a throwing `getItem` | A parse failure treated as "empty" lets the next add write `[newExpense]` over the whole history |
| DEC-023 | Security headers and CSP deferred to the first real deployment | No XSS sink exists in `src/` today; the blast-radius control matters when the origin is shared — recorded with a trigger, not omitted |
| DEC-024 | The unsaved expense lives in a module-level store, not router state | Router state is stripped after one render, so adding a second expense destroyed the first while the warning blamed reload (RVW-302). A module variable survives in-app navigation and dies on reload. Supersedes DEC-018. |
| DEC-025 | Warnings are focused, not merely inserted | A `role="alert"` mounted already-populated is not announced (RVW-306); `tabIndex={-1}` + focus on appearance makes REQ-103's *metric* true, not just its attribute |

## 6. Structural validation

| Check | Result |
|---|---|
| Coverage — every REQ addressed by a component | ✅ 10/10 (REQ-005 and REQ-104 to configuration) |
| Circular dependencies | ✅ none (verified against the graph above) |
| Interface completeness | ✅ five components, four with explicit signatures (two are routes) |
| Error cases defined | ✅ both storage functions declare their single error; `validateExpense` unchanged |
| Decision records | ✅ four, one per open question |
| Consistency with earlier decisions | ✅ no contradiction with DEC-007 (dev advisories), DEC-008 (branches), DEC-014 (optional classification) |

## 7. Risks carried into production

1. **Contract churn.** `Result` types touch ~8 existing tests. This is the declared contract change
   of REQ-102 AC1; each amended commit must name REQ-003.
2. **Three tasks, two files.** `expense.ts` (TASK-001, TASK-013) and `Home.tsx` (TASK-013,
   TASK-003) are edited by more than one task; merge order `001 → 013 → 004 → 003` is load-bearing.
3. **TASK-004 grew by one contract.** Id generation must consult the stored ids, not only the
   clock (RVW-202) — still 1 point, but no longer a one-line swap.
4. **TASK-003 is under-sized at 2 points.** Three failure paths, a contract change and a state
   carrier. **Proposed: 3 points** (sprint 8 → 9 of 10), pending the approval Gate.
5. **The payload gate has 48 kB of headroom.** Adding a date or utility library would breach it;
   that is the point, but it will surface as a build failure rather than a warning.

## 8. Security notes

Design-layer pass (OWASP / CWE). One HIGH, two MEDIUM, three LOW.

| # | Sev | Finding | Disposition |
|---|---|---|---|
| RVW-201 | **HIGH** | A corrupt store was read as *successfully empty*: the dashboard said "no expenses" and the next add overwrote the whole key | **Fixed in the design.** `'unreadable'` now covers a throwing `getItem`, unparseable JSON and non-array content; a write happens only after `ok: true`. REQ-002 AC1 and REQ-003 AC5 amended. |
| RVW-202 | MEDIUM | No id-uniqueness contract, and `handleDelete` filtered by id — removing **every** matching row | `makeId(existing)` with a collision check; deletion targets one row; list keyed by `${id}-${index}`. REQ-003 AC7 and REQ-004 AC4 added. |
| RVW-203 | MEDIUM | Router location state survives reload (`history.state.usr`) and bypassed the read guard | Carrier validated with the read predicate and stripped after first render. **Corrects DEC-018** — its "dies on reload" claim was wrong. |
| RVW-204 | LOW | No CSP or security headers in the nginx template | Deferred with an explicit trigger (first deployment) — DEC-023, a recorded deferral rather than an absence. |
| RVW-205 | LOW | Diagnostics could drift into logging raw store contents | Contract: error variants carry a closed literal; alert text is constant per mode; nothing logs raw values. Asserted in the tests. |
| RVW-206 | LOW | `Expense` asserted an enum the guard never checked | `StoredExpense` states the read shape honestly; narrowing happens in `classificationLabel()`. |

**Examined and clean:** authentication, authorisation, sessions, CSRF, CORS, TLS, injection, file
upload — N/A (no server, no accounts, no network). No XSS sink in `src/` (no `innerHTML`,
`dangerouslySetInnerHTML`, `eval`). No secrets in the tree; `.env*` excluded by both ignore files.

## 9. Inform-tier Decisions

Accepted at activity closure (default: all as-is).

- Error codes are closed string literals (`'unreadable'`, `'unwritable'`) rather than `Error`
  subclasses — smaller, and the literal is the whole contract.
- `StoredExpense` is a separate read-side type rather than widening `Expense` — the type now says
  what the guard actually verified.
- `classificationLabel()` is a total function in `expense.ts` — one source for the six display
  words, shared by the form and the list.
- No new dependency for the bundle check: a ~20-line Node script instead of a package.
- The coverage gate enforces **lines** per file at 100 %; statements, branches and functions are
  reported but not gated — `Home.tsx`'s uncovered branch would otherwise block day one.
- `makeId(existing)` receives the candidate ids explicitly rather than reading storage itself —
  keeps the function pure and testable.
- The design uses tables rather than a Mermaid diagram — the dependency graph fits in eight lines.

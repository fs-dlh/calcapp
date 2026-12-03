---
gse:
  type: design
  sprint: 1
  branch: main                           # branch-only strategy (DEC-008)
  status: draft
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [PLN-001]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-101, REQ-102, REQ-103, REQ-104]
    tested_by: []
    decided_by: [DEC-016, DEC-017, DEC-018, DEC-019]
---

# Design — Sprint 1

> Status: **draft.** The four architecture decisions below were accepted by the learner on
> 2026-12-03 and the design awaits the security pass and the approval Gate.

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

### Configuration (no component)

- **REQ-005** — repository remote and upstream tracking.
- **REQ-104** — coverage floor in `vite.config.ts`, payload budget after build, runtime-advisory
  gate in CI.

## 3. Shared State

| Name | Scope | Mechanism | Rationale | Traces |
|---|---|---|---|---|
| `unsaved expense + warning` | `AddExpense` → `Home` | React Router location state (`navigate('/', { state })`, `useLocation()`) | REQ-003 AC1 needs the row visible after navigation; AC4 needs it gone after reload. Location state does exactly that, with no new file. | REQ-003 |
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
type ReadResult  = { ok: true; expenses: Expense[] } | { ok: false; error: 'unreadable' }
type WriteResult = { ok: true }                      | { ok: false; error: 'unwritable' }

loadExpenses(): ReadResult
  // errors: 'unreadable' when getItem throws
  // invariants: never throws; returns stored rows untouched (no coercion, no rewrite);
  //             every returned row is renderable by Home (the RVW-1 contract)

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
3. **TASK-003 is under-sized at 2 points.** Three failure paths, a contract change and a state
   carrier. **Proposed: 3 points** (sprint 8 → 9 of 10), pending the approval Gate.
4. **The payload gate has 48 kB of headroom.** Adding a date or utility library would breach it;
   that is the point, but it will surface as a build failure rather than a warning.

## 8. Security notes

_Pending the design-layer security pass (OWASP/CWE triage over the four decisions). Findings will be
appended here before the design is marked approved._

## 9. Inform-tier decisions

_Filled at activity closure (Step 7)._

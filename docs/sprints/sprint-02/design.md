---
gse:
  type: design
  sprint: 2
  branch: main
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    implements: [REQ-007, REQ-105]
    tested_by: []
    decided_by: [DEC-031, DEC-032]
---

# Design — Sprint 2

## 1. Scope

One contract change, one consequence, no new component. TASK-016 is documentation and TASK-019 is
configuration; neither touches the architecture. TASK-017 changes **which stored rows the app is
willing to count**, and that is a read-side contract.

There is no new component, no new page, no new data model and no new dependency. The design is
deliberately one page: a short design that says one thing precisely is worth more than a long one
that restates sprint 1.

## 2. The contract change

`src/storage.ts → isRenderableExpense` currently accepts any non-empty `date`. It will require a
**real ISO calendar date**, using the validator the write path already has:

```ts
// expense.ts (already shipped, TASK-002)
export function isCalendarDate(value: string): boolean

// storage.ts
export function isRenderableExpense(value: unknown): value is StoredExpense {
  … && typeof expense.date === 'string' && isCalendarDate(expense.date)
}
```

**Why reuse and not a second regex (DEC-031):** "a date this app can count" must have exactly one
definition. Two implementations of the same rule drift — the write path would accept a date the read
path rejects, or the reverse, and the disagreement would be invisible because both are green.

**The invariant, stated exactly** (REVIEW found the first wording too strong): the *predicate* is
shared, but the two call sites apply it to different strings. `validateExpense` trims before calling
it, so it **accepts** `" 2026-11-10 "` and stores the trimmed form; `isRenderableExpense` passes the
stored string verbatim, so it **rejects** a padded value. That asymmetry is intentional and is the
whole point of DEC-032: the writer normalises, the reader does not. What must never diverge is the
definition of a valid date, and that is now one function.

## 3. The consequence, stated before it happens

| Stored row | Today | After |
|---|---|---|
| `2026-11-10` (ISO, valid) | rendered, counted | unchanged |
| `10/11/2026` (never ISO) | **rendered, silently uncounted** | hidden, counted in the "could not be shown" notice |
| `" 2026-11-10 "` (padded, older build) | **rendered, silently uncounted** | hidden, reported in the notice |
| `{}`, broken JSON row | dropped by the guard | unchanged |

The padded case is the one to notice: sprint 1's fence (DEC-010) said "we do not repair rows written
by an older build". This design does not repair them either — it **stops being silent about them**,
which is a presentation change with a visible cost: a user with a padded row sees it leave the list.
DEC-032 records that trade rather than leaving it to be discovered in a bug report.

## 4. What does not change

- `Home` already renders a notice when `rows.length > expenses.length`; the count and the copy exist
  and are tested (`DEC-028: preserves an unrenderable row`, `DEC-028: pluralises the notice`).
- The total still comes from the renderable rows, so it can no longer silently disagree with them.
- Writing is untouched: the write path already refuses a non-ISO date (TASK-002, v0.2.1).
- TASK-019 changes only how the CI job is *referenced*: no workflow logic, no step order, no
  permissions (already least-privilege). The SHA for each action is resolved from the GitHub API at
  the task — inventing one would break the pipeline it is meant to protect.

## 5. Decisions

| ID | Decision | Why |
|---|---|---|
| DEC-031 | The read guard reuses `isCalendarDate` from `expense.ts` | one definition of "a countable date"; two implementations drift silently |
| DEC-032 | A padded legacy row moves from *rendered and uncounted* to *hidden and reported* | the alternative is to keep a visible row outside the total, which is the disagreement RVW-106 and REQ-002 exist to end |

## 6. Structural validation

| Check | Result |
|---|---|
| Every REQ addressed | ✅ REQ-007 → storage guard + existing notice; REQ-105 → workflow file |
| Circular dependencies | ✅ none — `storage.ts` already imports from `expense.ts` |
| Interface completeness | ✅ `isCalendarDate` is exported and tested (TASK-002) |
| Error cases | ✅ an invalid stored date is not an error state; it is an unrenderable row, which the notice already handles |
| Data migration | none, by decision — rows are preserved, never rewritten (DEC-028) |

## 7. Risks

1. **A row can disappear from a user's list.** That is the intended effect and it is announced. The
   mitigation is the notice, not a migration.
2. **The notice has no action.** TASK-018 (pool) is the repair path; this sprint tells the truth and
   offers nothing further. Accepted at the scope Gate.
3. **A pinned action SHA can be wrong.** The mitigation is the CI run on the push that lands it — a
   pin that breaks the job is not a pin.

## 8. Inform-tier Decisions

- The README gains a dated "What changed" section rather than a rewrite of its history: the v0.1
  feature list is corrected in place and followed by what sprint 1 and 2 changed.
- TASK-019's SHA resolution is recorded in the commit body (tool + date), so a future reader can
  verify rather than trust.
- Preview is skipped: no new screen, no new visual language — the only change is the count inside an
  alert region that already exists and is already tested.
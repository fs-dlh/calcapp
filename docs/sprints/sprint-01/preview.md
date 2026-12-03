---
gse:
  type: preview
  sprint: 1
  branch: main
  preview_variant: static
  status: approved
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [PLN-001]
    implements: [REQ-001, REQ-002, REQ-003, REQ-006]
    decided_by: [DEC-017, DEC-018, DEC-019]
---

# Preview — Sprint 1

Four states of two existing screens, plus one walkthrough. Nothing here is new layout: the cycle
changes what the dashboard *says*, not how it looks.

Variant: **static** — the app already exists (v0.1, 41 tests), so a scaffold would either duplicate
it or overwrite it. Wireframes of states are the honest artefact; a runnable mock would be mistaken
for working code.

---

## State 1 — Dashboard, store reads fine (unchanged)

```
┌──────────────────────────────────────────────────┐
│  Dashboard    Add Expense                        │  ← nav, unchanged
├──────────────────────────────────────────────────┤
│  CalcApp                                         │
│  Total: 42.50 €                                  │
│                                                  │
│  42.50 € — Food — 2026-11-10 — Monthly  [Delete] │  ← type label added (TASK-013)
│  7.50 € — Transport — 2026-10-31 — Once-off [Del]│
└──────────────────────────────────────────────────┘
```

**Must not change:** the total, the newest-first order, the delete confirmation.
**Adds:** the classification word after the date, in the same line — no new column, no icon.

---

## State 2 — Dashboard, store cannot be read

```
┌──────────────────────────────────────────────────┐
│  Dashboard    Add Expense                        │
├──────────────────────────────────────────────────┤
│  CalcApp                                         │
│                                                  │
│  ⚠ Could not read your saved expenses.           │
│                                                  │
│  (no total. no list. no "No expenses yet".)      │
└──────────────────────────────────────────────────┘
```

**Why no total:** a `0.00 €` under a warning is the claim "you spent nothing", which is the same
false statement as an empty list. Both are withheld (DEC-017).
**Must not:** offer Delete, show a count, or suggest the data is gone — the store is unknown, not
empty.

---

## State 3 — Dashboard after a failed save

```
┌──────────────────────────────────────────────────┐
│  Dashboard    Add Expense                        │
├──────────────────────────────────────────────────┤
│  CalcApp                                         │
│  Total: 42.50 €                                  │
│                                                  │
│  ⚠ Not saved — the browser refused to store it.  │
│    It will be lost if you reload.                │
│                                                  │
│  42.50 € — Food — 2026-11-10 — Monthly           │
│    (not saved)                          [Delete] │
└──────────────────────────────────────────────────┘
```

After a reload the row and the warning are both gone — the warning's claim is literally true.

**Decided during preview:** the row is marked `(not saved)` — the truth sits where the expense is,
so it survives the banner being dismissed or scrolled past. REQ-003 AC1 was amended accordingly,
and the marker is text rather than styling (REQ-103).

---

## State 4 — Add page, classification control

```
┌──────────────────────────────────────────────────┐
│  Dashboard    Add Expense                        │
├──────────────────────────────────────────────────┤
│  Add Expense                                     │
│                                                  │
│  Amount      [ 42.50          ]                  │
│  Category    [ Food         ▾ ]                  │
│  Date        [ 2026-11-10     ]                  │
│  Type        [ Once-off     ▾ ]  ← new (TASK-013)│
│                                                  │
│                  [ Add ]                         │
└──────────────────────────────────────────────────┘
```

Options: Once-off · Daily · Weekly · Monthly · Quarterly · Yearly. Default: Once-off.

**Name debate, decided here rather than at review:** the control is **"Type"**, not "Repeats".
This cycle labels an expense; it does not make anything repeat. Calling it "Repeats" would promise
the next month and be wrong — the limitation is exactly what the requirements fence out.

---

## Walkthrough — TASK-001, a padded date (invisible fix)

```
Before                                After
──────                                ─────
devtools: store {… "date": " 2026-11-10 " }
dashboard in November:
  list shows the row                 list shows the row
  Total: 0.00 €  ← silently wrong    Total: 42.50 €
```

Nothing on screen changes shape. Only the number becomes true — which is why this fix is previewed
as a walkthrough rather than a screen.

---

## Interaction summary

| State | What the user can do | What is deliberately absent |
|---|---|---|
| 1. readable | add, delete, navigate | anything new besides the type word |
| 2. unreadable | navigate; still add (kept for the session) | delete, total, "No expenses yet" |
| 3. unsaved | navigate; reload clears it | a promise that it was saved |
| 4. add | choose a type, submit | any suggestion that it recurs |

## UX Notes

_UX heuristic pass (Nielsen + WCAG AA) was still running when this preview was accepted by the
learner. Its findings will be appended here and triaged — and the preview reopened if any is HIGH._

## Inform-tier Decisions

Accepted at closure (default: all as-is; any of these can be promoted later).

- Four **states of the existing screens** rather than a redesign — the cycle changes what the
  dashboard says, not how it looks.
- The control is labelled **"Type"**, not "Repeats" — a label never promises repetition the
  requirements fence out.
- **ASCII wireframes** rather than rendered images — disposable, diffable in git, no asset pipeline.
- Sample data (42.50 Food 2026-11-10 / 7.50 Transport 2026-10-31) reused from the existing tests,
  so the wireframes and the test fixtures describe the same world.
- State 2 shows **no total at all** rather than a greyed-out one — a dimmed `0.00 €` is still a
  readable claim.
- TASK-001 previewed as a **walkthrough** rather than a screen — the fix changes a number, not a
  layout.

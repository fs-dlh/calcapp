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
│    Nothing has been deleted. Reloading may help. │
│                                                  │
│  (no total. no list. no "No expenses yet".)      │
└──────────────────────────────────────────────────┘
```

**Why no total:** a `0.00 €` under a warning is the claim "you spent nothing", which is the same
false statement as an empty list. Both are withheld (DEC-017).
**Must not:** offer Delete, show a count, or suggest the data is gone — the store is unknown, not
empty.

---

## State 2b — an expense added *while* the store is unreadable

```
┌──────────────────────────────────────────────────┐
│  Dashboard    Add Expense                        │
├──────────────────────────────────────────────────┤
│  CalcApp                                         │
│                                                  │
│  ⚠ Could not read your saved expenses.           │
│    Nothing has been deleted. Reloading may help. │
│    Your new expense is kept for this session     │
│    only: 42.50 € — Food — 2026-11-10 — Monthly   │
│                                                  │
│  (still no total, no list)                       │
└──────────────────────────────────────────────────┘
```

**Why this state exists:** without it, the user adds an expense, the read still fails, and the
dashboard shows *exactly the screen they left* — Add appears broken and the expense is re-typed.
One labelled line, not a list: a list would imply the store is complete (RVW-301).

---

## State 3 — Dashboard after a failed save

```
┌──────────────────────────────────────────────────┐
│  Dashboard    Add Expense                        │
├──────────────────────────────────────────────────┤
│  CalcApp                                         │
│  Total: 42.50 €                                  │
│                                                  │
│  ⚠ Not saved — this expense is not stored.       │
│    It will be lost if you reload.                │
│                                                  │
│  Not saved — 42.50 € — Food — 2026-11-10 —       │
│  Monthly                              [Delete]   │  ← marker first (RVW-308)
└──────────────────────────────────────────────────┘
```

The row survives navigating to Add Expense and back; it is gone after a reload — the warning's
claim is literally true. The alert disappears when the unsaved row is deleted, so a warning never
outlives its cause (RVW-310).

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

UX heuristic pass (Nielsen + WCAG AA): 2 HIGH, 4 MEDIUM, 4 LOW. Both HIGH are fixed in this
revision; the MEDIUMs are folded into the states above; the LOWs are wording, also applied.

| # | Sev | Finding | Disposition |
|---|---|---|---|
| RVW-301 | **HIGH** | Adding while the store is unreadable landed on a screen that could not show the expense | New **State 2b**; the carried expense renders as one labelled line under the warning |
| RVW-302 | **HIGH** | The unsaved row died on the first navigation, not on reload — the warning made a false promise | Carrier moved to a module-level store (DEC-024, supersedes DEC-018) |
| RVW-303 | MED | "Type: Monthly" reads as a schedule; a reader may think the total under-counts | Helper line under the select: *"For labelling only — CalcApp does not create future expenses."* |
| RVW-304 | MED | Warning sat below the total in state 3 but above it in state 2 | One slot, always directly under the `h1`: warning → total → list |
| RVW-305 | MED | State 2 said what failed, not whether the data still existed | Copy now reads *"Nothing has been deleted. Reloading may help."* — true by REQ-003 AC5 |
| RVW-306 | MED | A `role="alert"` mounted already-populated is not announced | Warning receives `tabIndex={-1}` and is focused when it appears (DEC-025) |
| RVW-307 | LOW | The state-3 promise was unstable if a later write succeeded | Copy states only the stable fact: *"this expense is not stored"* |
| RVW-308 | LOW | `(not saved)` sat last, easiest to miss | Marker moves to the front of the row |
| RVW-309 | LOW | Delete failure (REQ-003 AC6) had no wireframe and no wording | Wording pinned: *"Not deleted — the browser refused to store the change."* |
| RVW-310 | LOW | The alert could outlive the row it described | Alert renders only while the unsaved row is present |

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

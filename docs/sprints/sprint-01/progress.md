# CalcApp × GSE-One — session one-pager

*Day-3 demo note · 2026-12-03 · not a methodology artefact — the evidence lives in
`docs/sprints/sprint-01/` (reqs, design, preview) and `.gse/decisions.md`.*

---

**1 · Setup.** GSE-One was installed but blind — no state, no plan. Now: Full mode, profile, plan.

**2 · Specified.** 6 functional + 4 non-functional requirements · 1 design · 5 screens · 25 decisions
journaled · 34 commits.

**3 · Caught, before any code.** Five blocking defects — 2 in the requirements, 1 security, 2 UX.
Including a corrupt-store bug that would have let the next save erase the whole history.

**4 · Shipped.** 0 lines of code. 41 tests untouched. Coverage still 98.63 %.

**5 · Next.** Three tasks, one red→green→merge loop inside the first hour:
`TASK-009` → `TASK-001` → `TASK-004` (3 points), then `TASK-014` if they land.

---

> *Nothing shipped. Everything decided — and five data-loss bugs killed on paper.*

---

## The requirements, in two tables

### Functional — what the app must do

| ID | Requirement |
|---|---|
| REQ-001 | A date is stored exactly as it was typed |
| REQ-002 | An unreadable store is reported, never disguised as empty |
| REQ-003 | A failed save or delete keeps the expense, marks it, warns — and never overwrites what could not be read |
| REQ-004 | Ids are generated without `crypto.randomUUID` and never collide, across sessions |
| REQ-005 | The work reaches the learner's own GitHub, and a fresh clone passes the tests |
| **REQ-006** | **Expenses are classified regular (daily / weekly / monthly / quarterly / yearly) or once-off** — *the learner's own request, see below* |

### Non-functional — how well

| ID | Requirement | Measured by |
|---|---|---|
| REQ-101 | Integrity: nothing accepted is silently excluded from the total | table-driven test, frozen clock |
| REQ-102 | No regression: 41 tests preserved, coverage not lowered, build type-checks | `test:run`, `test:coverage`, `lint`, `build` |
| REQ-103 | Warnings are announced, not merely coloured | `role="alert"` **plus focus on appearance** |
| REQ-104 | Gates enforced, not printed: per-file line coverage 100 %, 150 kB gzip budget, runtime advisories | build and CI fail, not warn |

## The requirement the learner added

> *"I want my expenses classified as either regular (daily / weekly / monthly / quarterly /
> yearly) or once-off."*

**Shipped as REQ-006**, deliberately as a **label only**:

- six values, `once-off` as the default;
- shown in words in the list ("Monthly", "Once-off");
- the monthly total is unchanged by the classification;
- it does **not** create future expenses — a monthly expense is still typed each month, and the
  form says so: *"For labelling only — CalcApp does not create future expenses."*

**Why label only:** auto-repetition needs 5+ points against 5 remaining, plus a design of its own
(when an occurrence materialises, how one is edited or skipped). The label cost 2 points and fits.

**What it cost:** 2 points (`TASK-013`), one new architectural decision, and the sprint went from
8 to 10 — its ceiling.

---

**For questions after the talk**

- *Which five defects?* RVW-101/102 (a requirement contradicting its own metric; a "never collide" rule no test checked), RVW-201 (corrupt store read as empty), RVW-301/302 (an expense added while storage was unreadable had nowhere to appear; the unsaved row died on the next click while the warning blamed reload).
- *Why no code?* Test strategy is the last gate before building; it hasn't run. Skipping it would have produced code the requirements could not verify.
- *What is proven?* 41 tests green, 98.63 % coverage, the working tree clean, and 34 commits on `main` — all of it local until `TASK-009` lands.

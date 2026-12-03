# CalcApp × GSE-One — session one-pager

*Day-3 demo note · 2026-12-03 · not a methodology artefact — the evidence lives in
`docs/sprints/sprint-01/` (reqs, design, preview) and `.gse/decisions.md`.*

---

**1 · Setup.** GSE-One was installed but blind — no state, no plan. Now: Full mode, profile, plan.

**2 · Specified.** 10 requirements · 1 design · 5 screens · 25 decisions journaled · 30 commits.

**3 · Caught, before any code.** Five blocking defects — 2 in the requirements, 1 security, 2 UX.
Including a corrupt-store bug that would have let the next save erase the whole history.

**4 · Shipped.** 0 lines of code. 41 tests untouched. Coverage still 98.63 %.

**5 · Next.** Three tasks, one red→green→merge loop inside the first hour:
`TASK-009` → `TASK-001` → `TASK-004` (3 points), then `TASK-014` if they land.

---

> *Nothing shipped. Everything decided — and five data-loss bugs killed on paper.*

---

**For questions after the talk**

- *Which five?* RVW-101/102 (a requirement contradicting its own metric; a "never collide" rule no test checked), RVW-201 (corrupt store read as empty), RVW-301/302 (an expense added while storage was unreadable had nowhere to appear; the unsaved row died on the next click while the warning blamed reload).
- *Why no code?* Test strategy is the last gate before building; it hasn't run. Skipping it would have produced code the requirements could not verify.
- *What is proven?* 41 tests green, 98.63 % coverage, the working tree clean, and 30 commits on `main` — all of it local until `TASK-009` lands.

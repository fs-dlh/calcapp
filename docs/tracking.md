# Tracking sheet — days 3 to 6 (CalcApp, then your mini-project, under GSE-One)

*Content licensed CC BY 4.0.*

The sheets of days 3 to 6 ask you to note your decisions "in the tracking sheet". This is that sheet.
Copy it into your CalcApp at the start of the exercise « Discover GSE-One on Your CalcApp » — its GSE-One install commands (hd06) do it for you, on the
branch `chore/gse-one`, before the install commit. It is committed with the rest of your work.

**You do not edit it by hand.** After each Gate, tell opencode in one sentence what you answered to the 3 questions and what you chose, and ask it to note it here, in the table of the exercise.

*Or ask opencode*, for example: "In docs/tracking.md, table of the exercise « Discover GSE-One on your CalcApp », row Mode: GSE-One proposed Full; I understood it; if it is wrong I lose some time on extra steps; I would have chosen the same. My choice: Full."

**Why this sheet.** GSE-One already writes each Gate decision in its own journal (`.gse/decisions.md`: the options, the choice, the agent's rationale). It does not keep your own reading — whether you understood, what you would lose, what you would have chosen. This sheet keeps it: it shows that you supervised the agent rather than approved it; the trainer reads it; it feeds the debriefs, the day-6 audit and the « GSE moment » of your demo.
The trainer reads it in your GitHub repository (it is public: write no key, no password, no client data).

The copy command alone, if you need it again (the same in Windows (WSL), Ubuntu and macOS):

```bash
cp ~/ai4se/ai4se-kit/syllabus/tracking-sheet.md ~/ai4se/calcapp/docs/tracking.md
```

*Or ask opencode:* "Copy ~/ai4se/ai4se-kit/syllabus/tracking-sheet.md to docs/tracking.md in this project; do not change it."

## The 3-question grid (at every Gate)

A Gate is a point where GSE-One stops and asks you to decide. Before you answer, ask yourself:

1. Do I understand what is proposed?
2. What do I lose if it is wrong?
3. Would I have chosen differently?

Rule of the course: **at least one change or one refusal per activity**. A Gate you always accept is not a Gate.

## Day 3 afternoon

### Exercise — Discover GSE-One on your CalcApp

| Gate | What GSE-One proposed | My answers to the 3 questions | My choice |
|---|---|---|---|
| Mode | Full — inventory → plan → requirements → design → preview → tests → build → review → fix → deliver → capitalise. Proposed because CalcApp has CI, 41 tests and a container image, which puts it above the "simple app" threshold. | *agent's reading, correct or accept: understood after asking for the Lightweight / Full comparison; cost if wrong is three extra document steps per cycle; no change of mind.* | **Full** |
| Commit straight on `main` (guardrail) | GSE-One writes its own state on `main` only when every file is record-only (`.gse/`, `.gitignore`); anything else is refused and must go through a branch. | *agent's reading, correct or accept: the guardrail blocked the first attempt because it inspects the repository before the command runs; accepted branch + merge rather than bypassing it.* | Branch + merge |

### Exercise — Plan the sprint

| Gate | What GSE-One proposed | My answers to the 3 questions | My change (split, reorder or remove a task) |
|---|---|---|---|
| Sprint plan | 4 tasks · 5 of 10 points — TASK-009 (repo wiring), TASK-001 (trim the date), TASK-004 (ids without `crypto.randomUUID`), TASK-003 (survive a storage failure). Chosen to close the three ways an expense can be lost, plus the repo. The coach argued for 5–6 points rather than the full 10. | Three changes: (1) cut TASK-005 (2 pts) after checking it was already satisfied by the RVW-1 fix — same coverage, not re-bought; (2) declined widening TASK-001 to date integrity at 2 pts, keeping the narrow 1-pt write-path fix; (3) added TASK-004 (1 pt) with its unique-id condition, which retired TASK-012 instead of scheduling it too. |

Tasks in `.gse/plan.yaml`: 6 — complexity points: 10 (at the ceiling)

### Exercise — Requirements and design

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-reqs` | 10 requirements (6 functional, 4 quality), each with Given/When/Then, plus an explicit out-of-scope fence | **Refused** widening TASK-001 to the read path (kept at 1 point), and refused auto-repeating expenses (label only). Accepted the delete-path and unreadable-store requirements after review showed a naive fix would have wiped history. |
| My measurable non-functional requirement | Per-file line coverage at 100%, failing the build and naming the file; 150 kB gzip payload budget; runtime-advisory gate | Added the gates myself — they were information, not enforcement, before today |
| `/gse-design` (Gate) | 5 components, no new dependency; storage failures as Results; unreadable store replaces list + total; router state for the unsaved expense | **Changed the carrier** after the UX pass: module store instead of router state (DEC-024). Accepted TASK-003 growing 2 → 3 points. |
| `/gse-preview` | Four static wireframes (readable / unreadable / failed save / add form) | **Added a fifth state** — an expense added while the store is unreadable had nowhere to appear; **required** the unsaved row to be marked, not just a banner. |

## Day 4 morning

### Exercise — Test strategy, production, review

My test strategy on paper (5 lines): levels, edge cases.

```text




```

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-tests` | | |
| `/gse-produce` (the failing acceptance test: is it my requirement?) | | |
| `/gse-review` | | |

**My reasoned refusal of a review finding** (at least one):

| Finding (RVW-…) | Severity | Why I refuse it |
|---|---|---|
| | | |

### Exercise — Measure your CalcApp

| Measure | Command | My result |
|---|---|---|
| Lint problems | `npm run lint` | |
| Coverage (statements) | `npm run test:coverage` | |
| Source files missing from the coverage table | `npm run test:coverage` | |
| Colour of the last CI run | GitHub, tab Actions | green / red |
| `/gse-health` compared with my numbers | `/gse-health` | |

## Day 4 afternoon

### Exercise — Full cycle and continuity

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-fix` (2 findings) | | |
| `/gse-deliver` — merge strategy (Gate) | | |
| `/gse-compound` | | |

**My own lesson** (also added in the capitalisation file):

```text

```

### Exercise — My project card

The card itself goes in `docs/project.md` of the mini-project. Here, only:

| Item | My answer |
|---|---|
| Mini-project repository address | |
| Trainer's verdict | green / reduce |
| What I reduced, if "reduce" | |

## Days 5 and 6 — your mini-project, short sprints

Copy this sheet once into your mini-project (in its folder, the same command with its own path):
`cp ~/ai4se/ai4se-kit/syllabus/tracking-sheet.md "$PWD/docs/tracking.md"`. Note your Gate decisions there as on CalcApp.

### Your trainer's advice (one line per `gse-advisor` ticket, at each sprint opening)

| Sprint | Ticket (title) | My decision: accept / keep / decline | Why (one line) |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |

## Decision log kept by the agent (from 2026-12-03)

Written after each Gate so nothing is reconstructed from memory. The exercise
tables above stay your own reading; this log records the facts — what was put to
you, what you answered, what followed. Rows marked *agent's reading* in the tables
above are the agent's summary of your intent and are yours to correct.

| # | Date | Question put to you | Your answer | What followed |
|---|---|---|---|---|
| 1 | 2026-12-03 | Which language for chat and documents? | English | All chat and documents in English |
| 2 | 2026-12-03 | IT expertise | Beginner | One question at a time, plain vocabulary first |
| 3 | 2026-12-03 | Background | Learning web development | Web-page examples |
| 4 | 2026-12-03 | Answer length | Balanced | — |
| 5 | 2026-12-03 | Explanation style | Example first | A concrete case before the rule |
| 6 | 2026-12-03 | Comfort with formal documents | Can read them | Full-mode documents kept at full precision |
| 7 | 2026-12-03 | Who decides | Ask me when it matters (collaborative) | Gate on consequential choices, small ones reported |
| 8 | 2026-12-03 | Learning goals | 5: tests, safe changes, planning, reading code, the method | Coach may offer up to 3 short sessions per cycle |
| 9 | 2026-12-03 | Tips while working | On | One-line explanation the first time a concept appears |
| 10 | 2026-12-03 | Emoji | On | Status markers in output |
| 11 | 2026-12-03 | Your name | Faruk | Display name in pages and documents |
| 12 | 2026-12-03 | Working mode | Full | Nine steps per cycle (see the Mode row above) |
| 13 | 2026-12-03 | Add linking labels to the existing documents? | Leave them untouched | `plan.md`, `review.md` and this sheet are not rewritten |
| 14 | 2026-12-03 | Learning goals — revisit | Kept the 3, added "reading and improving code" and "the GSE-One method" | Inline explanation of every GSE-One concept, on first use |
| 15 | 2026-12-03 | Merge the vocabulary rule into `main`? | Yes | The rule now applies in every session |
| 16 | 2026-12-03 | Keep my answers in this file? | Yes | This log |
| 17 | 2026-12-03 | Sprint 1 scope: how ambitious? | 5–6 points, must-haves plus one | PLN-001 created at 4 tasks / 6 points, following the coach's argument over the agent's 10-point proposal |
| 18 | 2026-12-03 | Branch model for every task? | Course convention, no worktrees | `feat/…` / `fix/…` / `test/…` off `main`, `branch-only` — a recorded deviation from GSE's default (DEC-008) |
| 19 | 2026-12-03 | Approve PLN-001? | Yes, as written | Plan active; requirements is the next step |
| 20 | 2026-12-03 | What would a 2–3 task demo show? → replan | Drop TASK-005, keep TASK-001 narrow | 4 points; TASK-005 deferred as already covered, RVW-7 marked resolved in the review (DEC-010) |
| 21 | 2026-12-03 | Which task to add? | TASK-004, with the unique-id condition | 5 points; TASK-012 retired as absorbed rather than scheduled twice (DEC-011) |
| 22 | 2026-12-03 | Amend a requirement? (your own request) | Expenses classified as regular or once-off | REQ-006 + TASK-013, **label only** — repetition fenced to cycle 2 (DEC-013) |
| 23 | 2026-12-03 | Approve REQ-006? | As written | Six values, once-off default, tolerance in the renderer |
| 24 | 2026-12-03 | Which non-functional requirements matter? | Accepted the three CI gates | REQ-104 + TASK-014 |
| 25 | 2026-12-03 | Confirm TASK-014 at 2 points? | Yes | Per-file line gate at 100%; sprint at the 10-point ceiling |
| 26 | 2026-12-03 | The four design decisions (OQ-001/002/004/005) | Accept all four | Results, unreadable replaces list+total, router carrier, native select |
| 27 | 2026-12-03 | Approve design + re-size TASK-003? | Yes | TASK-003 2 → 3 points (DEC-020) |
| 28 | 2026-12-03 | Seven inform-tier decisions | Accept all | Recorded in the design's closing section |
| 29 | 2026-12-03 | Preview variant? | Static wireframes | App already exists; a scaffold would duplicate it |
| 30 | 2026-12-03 | Should an unsaved expense be marked in the list? | Yes, mark the row | REQ-003 AC1 amended — the preview found the requirement spoke only of a banner |
| 31 | 2026-12-03 | Approve the preview? | Yes | Workflow advanced to test strategy |
| 32 | 2026-12-03 | Two UX blockers (invisible expense, wrong carrier lifetime) | Fix both properly | Module-level carrier (DEC-024 supersedes DEC-018); fifth wireframe added |
| 33 | 2026-12-04 | Sprint 1 is planned and idle — strategy, TASK-009, or old findings first? | Show the first sprint task, its requirement and its acceptance criteria before choosing | Displayed TASK-009 / REQ-005 with all three criteria; choice still open, and the agent corrected its own earlier claim that TASK-009 needed a guardrail override |
| 34 | 2026-12-04 | Approve the verification plan (39 checks)? | Explain the levels of the strategy using the first requirement | Level-by-level walkthrough of REQ-001: unit (TST-001) vs integration (TST-020, TST-021), and why no policy test derives from a behavioural requirement; choice still open |
| 35 | 2026-12-04 | Which edge cases does the strategy cover? | amount 0, negative, empty list, 1,000 rows | Three were covered, one was not; the amount rule existed only as an inherited test and the "tens of rows" scale claim was an assumption — both now named (TST-010, TST-044) and two open observations recorded (OQ-007 amount upper bound, OQ-008 performance) |
| 36 | 2026-12-04 | REQ-006 AC7 needs a carrier that TASK-003 builds later — how should TASK-013 handle it? | Split: AC7 to TASK-003 | DEC-026; TASK-013 delivers six of seven criteria, TASK-003 gains the carried-classification assertion |
| 37 | 2026-12-04 | Rows the read guard rejects are dropped and then overwritten — how should the storage boundary behave? | Never write back a shorter list | DEC-028; `ReadResult` carries the parsed rows, writes append to them, a notice appears when rows are hidden |
| 38 | 2026-12-04 | A second failed save overwrites the first unsaved expense — what should the carrier do? | Carry a list | DEC-029; `pending.ts` holds a list, each row deletable, the warning states the count |
| 39 | 2026-12-04 | REQ-103 AC1 requires a live region *and* focus, which double-announces and loses focus on removal — amend? | Amend REQ-103 AC1 | DEC-030; announce via `role="alert"`, focus the heading after a delete, announce removals through a persistent region |
| 40 | 2026-12-04 | Where should the six methodology findings go? | Both — export and draft tickets | `methodology-feedback.md` written; three tickets drafted in `.gse/compound-tickets-draft.yaml`, to be submitted only after a per-ticket Gate at `/gse:integrate` |
| 41 | 2026-12-04 | `/gse:deliver` was run again on a closed sprint — what should it do? | Close, nothing to deliver | No-op: pre-flight clean, no branch to merge; v0.2 and v0.2.1 stand. The 5 open findings, M-04, the read-path gap and the 6 pool tasks are cycle-2 scope |
| 42 | 2026-12-04 | Sprint frozen — quick-fix RVW-11, open sprint 2, or cancel? | Quick-fix RVW-11 | Error page on the root route (`errorElement`); 3 tests, 132/132, coverage 100 %; merged into main. The other four findings stay for cycle 2 |
| 43 | 2026-12-04 | Sprint 2 compound: where should the four methodology themes go? | Export only | `docs/sprints/sprint-02/methodology-feedback.md` written; no new ticket drafted, the three sprint-1 drafts still await a submission decision at `/gse:integrate` |
| 44 | 2026-12-04 | Submit the three methodology tickets to nicolasguelfi/gensem (public)? | Submit all three | Opened issues #20 (ATDD falsifiability), #21 (deferred Gates / decision triggers), #22 (P16 counters), labelled `ai4se-ed2`; nothing else changed in the repo |

**Still to be decided** (the exercise rows above stay blank until then): test strategy,
review, fix, deliver, capitalise.

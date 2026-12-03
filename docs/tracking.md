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
| Mode | | | |
| Commit straight on `main` (guardrail) | | | |

### Exercise — Plan the sprint

| Gate | What GSE-One proposed | My answers to the 3 questions | My change (split, reorder or remove a task) |
|---|---|---|---|
| Sprint plan | | | |

Tasks in `.gse/plan.yaml`: ___ — complexity points: ___

### Exercise — Requirements and design

| Activity | What GSE-One proposed | My change or my refusal, and why |
|---|---|---|
| `/gse-reqs` | | |
| My measurable non-functional requirement | | |
| `/gse-design` (Gate) | | |
| `/gse-preview` | | |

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

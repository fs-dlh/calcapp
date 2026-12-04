---
gse:
  type: test
  sprint: 2
  branch: main
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [PLN-002]
    implements: [REQ-007, REQ-105, REQ-101, REQ-104]
    decided_by: [DEC-031, DEC-032]
---

# Test Definitions — Sprint 2

> Delta on sprint 1's strategy (`docs/sprints/sprint-01/test-strategy.md`), which stays the
> reference for the 42 tests already in place. This sprint adds **6 TSTs** and one manual check.
> Ranges used: 045–049 (integration), 057–059 (policy / acceptance).

## Test Strategy

- **Domain:** web (unchanged) · **Framework:** Vitest 4 + Testing Library + jsdom (unchanged)
- **Pyramid target:** unchanged — sprint 2 adds 4 integration and 2 acceptance checks; the
  distribution stays ~14 % unit / 69 % integration / 12 % acceptance / 5 % policy.
- **Coverage target:** unchanged — per-file lines 100 %, gated. No exception is requested for the
  new predicate; if it cannot reach 100 %, the test is wrong, not the gate.
- **Rationale:**
  1. **The change is a state transition, not a function.** `isRenderableExpense` returning `false`
     matters only because a row *leaves the list and appears in a count*. A unit test of the
     predicate would pass while the notice said nothing — so the proof lives where the user sees it.
  2. **REQ-105 is not behaviour, it is a fact about a file.** A 40-character SHA either is in
     `ci.yml` or is not; asserting it as configuration (the style already used for the gate wiring)
     is cheaper and more honest than pretending a test can run GitHub's job.
  3. **The padded-row case is a deliberate regression risk.** DEC-032 changes what an existing user
     sees; a test that treats `" 2026-11-10 "` exactly like `10/11/2026` is what stops a future
     reader from "fixing" one and not the other.
- **Alternative considered:** a property test over generated date strings to prove
  `isCalendarDate` rejects everything non-ISO. *Now:* a generator plus shrinking for a rule that is
  a regex and a round-trip check — more machinery than the risk. *3 months:* a rule change would be
  re-verified by hand. *1 year:* worth it only if the date rule becomes configurable or locale-aware.
- **Revisit when:** the repair path (TASK-018) lands — that adds UI, and the preview skip recorded in
  the design stops being valid.
- **CI:** unchanged. The three gates run on every push; `REQ-105 AC2` is verified on the push that
  lands TASK-019.

## Test specs

### TST-045 — an uncountable stored row is reported

- **Validates:** REQ-007 AC1 · **Component:** `Home` · **Level:** integration
- **Given** a stored row whose `date` is `10/11/2026` · **When** the dashboard renders · **Then** the
  "could not be shown" notice appears with a count of 1, and the row is **not** in the list.
- **Board:** `tests/Home.test.tsx`, next to the DEC-028 tests.

### TST-046 — that row is preserved, and the count is exact

- **Validates:** REQ-007 AC2 · **Component:** `Home` + `storage` · **Level:** integration
- **Given** two uncountable rows and one valid row · **When** the dashboard renders · **Then** the
  notice says **2**, the list shows 1, and `localStorage` still holds all three rows unchanged —
  same objects, same order, no rewrite.

### TST-047 — silence when everything is countable

- **Validates:** REQ-007 AC3 · **Component:** `Home` · **Level:** integration
- **Given** only ISO-dated, countable rows (including the readable-and-empty case) · **When** the
  dashboard renders · **Then** **no** "could not be shown" notice appears.
- **Edge cases:** empty store; one row; 1,000 rows.

### TST-048 — a padded legacy row is treated identically

- **Validates:** REQ-007 AC4, DEC-010, DEC-032 · **Component:** `Home` · **Level:** integration
- **Given** a stored row dated `" 2026-11-10 "` · **When** the dashboard renders · **Then** it is
  hidden and counted exactly like `10/11/2026`, and the total excludes it — the same outcome by the
  same path, not by a special case.
- **Why:** DEC-010 declines to *repair* such a row; REQ-007 declines to stay *silent* about it. A
  test that only covers `10/11/2026` would let the padded case drift back to being rendered.

### TST-057 — every action is pinned to a commit SHA

- **Validates:** REQ-105 AC1 · **Level:** policy
- **Given** `.github/workflows/ci.yml` · **When** the test reads it · **Then** every `uses:` line
  matches `@[0-9a-f]{40}` and carries the human version in a trailing comment.
- **Board:** `tests/gates.test.ts`.

### TST-058 — the job is still least-privilege

- **Validates:** REQ-105 AC3 · **Level:** policy
- **Given** the same file · **Then** `permissions:` is present with `contents: read`, and the
  checkout step sets `persist-credentials: false` — pinning must not have quietly removed either.

### M-05 — the pinned run is green (manual, at DELIVER)

- **Validates:** REQ-105 AC2 · **Level:** manual
- **Given** the push that lands TASK-019 · **Then** the CI run completes successfully. A pin that
  breaks the job is not a pin; this is the only check that can say so.

## Not covered, by design

- **TASK-016 (README)** has no TST. A documentation claim is verified by reading it against the code
  and the suite — REVIEW does that with the shipped behaviour in hand. Pretending a test can prove a
  README true would be the kind of green tick this project spent a sprint removing.
- **The repair path** (TASK-018) is out of this sprint; its tests arrive with it.

## TST-SPEC review pass

6 TSTs, none carrying `quality_gap: true` → below the 20-TST trigger, no auto review. The user can
force one with `/gse:tests --review-specs`; I would not spend it on six specs against an approved
design.
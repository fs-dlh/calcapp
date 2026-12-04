---
gse:
  type: produce-record
  sprint: 1
  branch: chore/fix-github-remote
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [TASK-009]
    implements: [REQ-005]
    decided_by: [DEC-008]
---

# PRODUCE — TASK-009 — Point the repository at your own GitHub copy

**Type:** config · **Complexity:** 1 · **Branch:** `chore/fix-github-remote` (from `main`, per DEC-008)
**Test mode:** `test-after` — the task is `artefact_type: config`, so the `auto` strategy does not
apply `atdd` (no acceptance test is written before a configuration change). Verification is manual,
per REQ-005's `Verification` field (RVW-108 exempts config-type requirements from TST coverage).

## What changed

| Item | Before | After |
|---|---|---|
| `main` upstream | `origin/main` → nicolasguelfi/calcapp-starter (not writable) | `mine/main` → fs-dlh/calcapp |
| `origin` | course starter | **unchanged** — still fetches from the starter |
| Commits on the learner's GitHub | 7e31c54 (46 commits behind) | 0c038bf (fast-forward, all 46 published) |

No product code changed. The change lives in the repository configuration (`.git/config`), which is
why this branch carries a record rather than a diff: there is no file to review, so the review target
is the evidence below.

## Evidence — REQ-005 acceptance criteria

| AC | Check | Result |
|---|---|---|
| AC1 | `git push mine main:main` exits 0 and the remote shows the install commit | ✅ `7e31c54..0c038bf main -> main`; `git ls-remote mine refs/heads/main` = `0c038bf`; `chore: install GSE-One` (56cc716) is an ancestor of `mine/main` |
| AC2 | no push is attempted to `origin` | ✅ `git remote -v` still shows `origin` = course starter; the push named the remote explicitly (`mine`), so `origin` was never a candidate |
| AC3 | a fresh clone is complete, not merely present | ✅ `git clone https://github.com/fs-dlh/calcapp.git /tmp/opencode/calcapp-verify` → `npm ci` → `npm run test:run` = **41 tests, 7 files, all passing** |

```
To https://github.com/fs-dlh/calcapp.git
   7e31c54..0c038bf  main -> main
```

## Warnings raised at push time

- **11 open review findings** (the `review_findings_on_push` guardrail, soft): 9 from the pre-sprint
  review (`docs/review.md`, each mapped to a sprint task) + RVW-315 (Gate at TASK-003) + RVW-324
  (deferred to DELIVER). Nothing unscheduled or unknown.
- **Publication scope:** the push includes `.gse/` (state, profile, decision log) and `docs/`, which
  are already tracked in git. No `.env*` file is tracked (`.gitignore` excludes them). This was
  stated before the push and accepted by proceeding.

## What this unblocks

REQ-104 AC4 — CI on `fs-dlh/calcapp` — becomes observable: every push and pull request now runs
`npm ci` → `lint` → `test:coverage` → `build`. TASK-014 will add the three gates and can only be
verified once this exists. The workflow file was already in the tree; it now fires.

## Not done here (and why)

- **No branch protection** on `fs-dlh/calcapp` — out of REQ-005's scope; a candidate for cycle 2.
- **No remote rename** (`origin`/`mine` kept as they are) — renaming would break the course starter's
  fetch path for no benefit, and the task's AC2 explicitly requires that `origin` keep pointing there.
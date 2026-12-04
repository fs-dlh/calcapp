---
gse:
  id: LRN-003
  type: learning
  sprint: 2
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [RVW-363, RVW-351]
    implements: [REQ-105]
---

# Assert the effect, not the shape

A test can check that something *looks* right, or that it *does* the right thing. The first kind
passes for fabricated values. This project produced five of them in two sprints, and every one was
caught by a reviewer rather than by the suite.

## The three from sprint 2

| Test | What it checked (shape) | What would have passed | What it should check (effect) |
|---|---|---|---|
| `TST-057` pin | the reference matches `@[0-9a-f]{40}` | `@0000000000000000000000000000000000000000` | the run that uses the pin succeeds |
| `TST-058` permissions | the text contains `contents: read` | a job-level `permissions: write-all` overriding it | exactly one effective permissions block |
| `TST-050` coverage gate | the config contains `lines: 100` | `thresholds.autoUpdate: true`, or excluding the file that fails | a deliberately under-covered fixture exits non-zero |

And from sprint 1: a test that 50 ids differ (an internal counter made them differ), and a flow test
that passed without the caller passing the stored ids. Same shape, different subject.

## The question that catches it

> **Could a fake pass this?**

Not "is the assertion true?" — a shape test is true. Ask what the *weakest plausible wrong
implementation* would do, and whether the assertion notices. For a pin: a wrong hash is plausible.
For permissions: a job-level override is plausible. For coverage: `autoUpdate` is a real option.

## Why the effect is sometimes unavailable

The effect of a pin is a CI run — no local test can cause one. That does not make a shape test wrong;
it makes it **insufficient on its own**. Then the honest move is to say so and record the run
(`TCP-008`), rather than let a regex stand in for evidence. The failure mode is not the shape test; it
is believing it.

## The habit

Two lines in the red commit: *"this fails if …"* and *"a fake would fail because …"*. If the second
sentence is hard to write, the test is checking a shape.
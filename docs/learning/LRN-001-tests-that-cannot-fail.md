---
gse:
  id: LRN-001
  type: learning
  sprint: 1
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [TST-006, TST-033, RVW-328]
    implements: [REQ-004]
---

# Tests that cannot fail

A test is evidence only if some plausible wrong implementation breaks it. Two tests in this sprint
looked like evidence and were not.

## The pattern

TST-006, first version: generate 50 ids, assert they are all different. It passed. It would also have
passed against a `makeId` that ignored the stored ids entirely — because an internal counter already
made every id different. The coverage report is what exposed it: the collision-retry line had
**executed zero times**. A green test on dead code is not evidence; it is decoration.

The corrected version forces the collision the requirement describes: reset the module, generate an
id, reset it again with the same frozen clock and randomness, then hand the first id back as
"already stored". Two fresh instances produce the *same* first candidate, so the only way to pass is
to consult the stored ids.

TST-033, one level up: it stubbed the randomness but not the clock, so the two ids differed by
timestamp regardless of what the add flow passed. `makeId([])` would have passed. The fix observes
the argument directly — the test asserts the caller, not the result.

## What to ask of every test

1. **What wrong implementation would still pass this?** Name it. If you cannot, the test is weak.
2. **Is the assertion about the claim, or about something adjacent?** "Ids differ" is adjacent to
   "the caller passed the stored ids".
3. **What would have to change for this to fail?** If the answer is "nothing realistic", it is a
   regression *guard*, which is fine — but say so, and do not count it as proof of new behaviour.

## Why coverage does not save you

Line and branch coverage say a line ran. They cannot say the *result* was checked. The carried
expense was shown-but-not-counted, and every branch ran while nothing asserted the number. Coverage
found the dead collision loop only because the loop never ran at all — the weakest possible signal,
and the one that happened to be visible.

## The habit

Write the falsifiability sentence in the red commit: *"this test fails if …"*. If the sentence is
hard to write, the test is not ready.
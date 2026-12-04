---
gse:
  id: LRN-002
  type: learning
  sprint: 1
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [DEC-024, DEC-029, RVW-302]
    implements: [REQ-003]
---

# Where state lives decides what it promises

An expense that could not be saved has to be kept *somewhere*. The place you choose determines how
long it survives — and therefore what the warning may promise the user.

## Three lifetimes, three behaviours

| Where | Survives a reload? | Survives in-app navigation? | What it costs |
|---|---|---|---|
| React state inside a page | no | no — the page unmounts | disappears the moment you leave the screen |
| Router location state | no | **no** — stripped after one render | the second add destroys the first (RVW-302) |
| A module-level variable | **no** | yes | one global, invisible to React |
| `sessionStorage` | **yes** | yes | the warning "it will be lost if you reload" becomes a lie |

This sprint needed exactly the third row: survives going to the Add page and back (the likely next
action), dies on reload (what the warning promises). The first design used the second row and the
review caught it by constructing the one path it fails — add, navigate, come back.

## Why the choice is a promise

> *"Not saved — this expense is not stored. It will be lost if you reload."*

That sentence is either true or false, and which one it is depends entirely on where the object
lives. A `sessionStorage` carrier would keep the row across reloads and make the app *kinder* and the
message *false*. That is why the test asserts both halves: the row is gone after a fresh module
graph, **and** neither web storage ever held it.

## The general rule

Pick the lifetime from the promise you intend to make, then write the test that would fail if the
implementation drifted to a different row of that table. Lifetimes are invisible in code review; they
are only visible in tests that cross the boundary — navigate, reload, unmount.
import { vi } from 'vitest'
import type { ExpenseDraft } from '../src/expense'
import { validateExpense } from '../src/expense'
import { existingIds, loadExpenses, saveExpenses, STORAGE_KEY } from '../src/storage'

const expenses: ExpenseDraft[] = [
  { amount: 42.5, category: 'Food', date: '2026-11-10' },
  { amount: 7.5, category: 'Transport', date: '2026-10-31' },
]

// REQ-002 / REQ-003 contract change (REQ-102 AC1, declared in the sprint's test strategy):
// both functions return a discriminated Result instead of returning a bare array or throwing.
// The read side must therefore distinguish three states — readable, readable-and-empty,
// unreadable — because "0 expenses" and "could not read" are different claims (DEC-017).
describe('saveExpenses and loadExpenses', () => {
  it('loads exactly what was saved', () => {
    saveExpenses(expenses)

    expect(loadExpenses()).toMatchObject({ ok: true, expenses })
  })

  it('loads an empty list after saving an empty list', () => {
    saveExpenses(expenses)
    saveExpenses([])

    expect(loadExpenses()).toMatchObject({ ok: true, expenses: [] })
  })

  it('returns an empty list when nothing was ever saved', () => {
    expect(loadExpenses()).toMatchObject({ ok: true, expenses: [] })
  })

  // TST-005 — REQ-002 AC1, DEC-022. A parse failure is NOT an empty store: treating it as
  // one lets the next add write `[newExpense]` over the whole history (RVW-201). This
  // replaces the pre-sprint expectation that corrupt JSON read as an empty list.
  it('TST-005: reports an unreadable store when the stored JSON is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, '{"amount": 42.5, "category":')

    expect(loadExpenses()).toMatchObject({ ok: false, error: 'unreadable' })
  })

  it.each(['{}', '"hello"', 'null', '42', '{"expenses": []}'])(
    'TST-005: reports an unreadable store when the JSON is not a list (%s)',
    (raw) => {
      localStorage.setItem(STORAGE_KEY, raw)

      expect(loadExpenses()).toMatchObject({ ok: false, error: 'unreadable' })
    },
  )

  // TST-004 — REQ-002 AC1: a blocked or failing store throws on getItem (private mode,
  // exhausted quota, a partitioned origin). The guard must never let that reach a render.
  it('TST-004: reports an unreadable store when reading throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    expect(loadExpenses()).toMatchObject({ ok: false, error: 'unreadable' })
  })

  it('drops stored entries it cannot render and keeps valid drafts', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
        { id: 'no-amount', category: 'Food', date: '2026-11-10' },
        { id: 'string-amount', amount: '42.5', category: 'Food', date: '2026-11-10' },
        { id: 'zero-amount', amount: 0, category: 'Food', date: '2026-11-10' },
        { id: 'unknown-category', amount: 1, category: 'Rent', date: '2026-11-01' },
        { id: 'blank-date', amount: 1, category: 'Food', date: ' ' },
        null,
      ]),
    )

    expect(loadExpenses()).toMatchObject({
      ok: true,
      expenses: [{ id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' }],
    })
  })

  // saveExpenses accepts a bare draft (plan T3), so the read side accepts one too:
  // the guard mirrors the write contract, it does not tighten it.
  it('keeps a valid draft that carries no id', () => {
    saveExpenses([{ amount: 7.5, category: 'Transport', date: '2026-10-31' }])

    expect(loadExpenses()).toMatchObject({
      ok: true,
      expenses: [{ amount: 7.5, category: 'Transport', date: '2026-10-31' }],
    })
  })

  // TST-009 — REQ-002 AC3. "Readable and empty" must stay reachable and must stay
  // distinguishable from "unreadable": it is the only state allowed to say 0,00 €.
  it('TST-009: an empty but readable store is a success, not a failure', () => {
    saveExpenses([])

    expect(loadExpenses()).toMatchObject({ ok: true, expenses: [] })
  })

  // TST-003 (TASK-013) — the read side returns the field exactly as stored: no default,
  // no coercion, no rewrite. Rewriting would destroy the label on the next add.
  it('TST-003: returns an absent or unknown classification exactly as stored', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'plain', amount: 1, category: 'Food', date: '2026-11-01' },
        { id: 'odd', amount: 2, category: 'Food', date: '2026-11-02', classification: 'fortnightly' },
      ]),
    )

    expect(loadExpenses()).toMatchObject({
      ok: true,
      expenses: [
        { id: 'plain', amount: 1, category: 'Food', date: '2026-11-01' },
        { id: 'odd', amount: 2, category: 'Food', date: '2026-11-02', classification: 'fortnightly' },
      ],
    })
  })

  // TST-020 (TASK-001) — what validateExpense accepted is what gets stored.
  it('TST-020: stores and reads back a validated padded date trimmed', () => {
    const accepted = validateExpense({ amount: 42.5, category: 'Food', date: ' 2026-11-10 ' })
    if (!accepted.ok) throw new Error('expected the expense to be accepted')

    saveExpenses([accepted.value])

    expect(loadExpenses()).toMatchObject({
      ok: true,
      expenses: [{ amount: 42.5, category: 'Food', date: '2026-11-10' }],
    })
  })

  // REQ-003 AC6/AC1 — the write side reports instead of throwing, so the caller can warn
  // the user and keep the expense in session state.
  it('reports an unwritable store when writing throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    expect(saveExpenses(expenses)).toEqual({ ok: false, error: 'unwritable' })
  })

  it('reports success when the write lands', () => {
    expect(saveExpenses(expenses)).toEqual({ ok: true })
  })

  // RVW-341 — a blocked origin throws on the `localStorage` ACCESSOR, before getItem exists to
  // be called. The stub above only exercises the method; this pins the shape the browser uses.
  it('TST-004: reports an unreadable store when the accessor itself throws', () => {
    const getter = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError')
    })

    expect(loadExpenses()).toEqual({ ok: false, error: 'unreadable' })

    getter.mockRestore()
  })

  it('reports an unwritable store when the accessor itself throws', () => {
    const getter = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError')
    })

    expect(saveExpenses(expenses)).toEqual({ ok: false, error: 'unwritable' })

    getter.mockRestore()
  })
})
// REQ-004 AC4 / DEC-028 — ids are collected from the RAW rows, so a row the guard hides still
// contributes its id and a new id cannot collide with it.
describe('existingIds', () => {
  it('collects the ids of stored rows, including rows the guard would reject', () => {
    expect(
      existingIds([
        { id: 'a', amount: 1, category: 'Food', date: '2026-11-01' },
        { id: 'hidden', amount: 1, category: 'Food', date: '10/11/2026' },
        { amount: 1, category: 'Food', date: '2026-11-02' },
        null,
        42,
        { id: 7 },
      ]),
    ).toEqual(['a', 'hidden'])
  })
})

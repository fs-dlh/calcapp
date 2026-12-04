import { afterEach, describe, expect, it } from 'vitest'
import { clear, read, remember } from '../src/pending'
import type { StoredExpense } from '../src/storage'

// The carrier holds at most one unsaved expense for the life of the page (DEC-024).
describe('pending carrier', () => {
  afterEach(() => {
    clear()
  })

  it('remembers an expense and the reason it was not stored', () => {
    remember({ amount: 42.5, category: 'Food', date: '2026-11-10' }, 'unwritable')

    expect(read()).toEqual({
      expense: { amount: 42.5, category: 'Food', date: '2026-11-10' },
      reason: 'unwritable',
    })
  })

  it('clears on demand', () => {
    remember({ amount: 42.5, category: 'Food', date: '2026-11-10' }, 'unwritable')

    clear()

    expect(read()).toBeNull()
  })

  // RVW-203: the carrier is validated with the reader's predicate, so a malformed object
  // can never reach the renderer — it leaves the slot empty instead.
  it('refuses an expense the reader could not render', () => {
    remember({ amount: 0, category: 'Food', date: '2026-11-10' } as unknown as StoredExpense, 'unwritable')

    expect(read()).toBeNull()
  })
})
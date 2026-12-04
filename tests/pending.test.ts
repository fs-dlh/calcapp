import { afterEach, describe, expect, it, vi } from 'vitest'
import { clear, read, remember } from '../src/pending'
import type { StoredExpense } from '../src/storage'

// The carrier holds a LIST of unsaved expenses for the life of the page (DEC-029). It used to
// hold one, so a second failed add silently destroyed the first.
describe('pending carrier', () => {
  afterEach(() => {
    clear()
  })

  it('remembers an expense and the reason it was not stored', () => {
    remember({ amount: 42.5, category: 'Food', date: '2026-11-10' }, 'unwritable')

    expect(read()).toEqual([
      {
        expense: { amount: 42.5, category: 'Food', date: '2026-11-10' },
        reason: 'unwritable',
      },
    ])
  })

  // TST-026 (carrier half) — the loss RVW-315 named: a second failed save must not destroy the
  // first expense.
  it('TST-026: appends a second expense instead of replacing the first', () => {
    remember({ amount: 10, category: 'Food', date: '2026-11-10' }, 'unwritable')
    remember({ amount: 20, category: 'Leisure', date: '2026-11-11' }, 'unwritable')

    expect(read().map((entry) => entry.expense.amount)).toEqual([10, 20])
  })

  it('clears one entry by index and everything without one', () => {
    remember({ amount: 10, category: 'Food', date: '2026-11-10' }, 'unwritable')
    remember({ amount: 20, category: 'Leisure', date: '2026-11-11' }, 'unwritable')

    clear(0)
    expect(read().map((entry) => entry.expense.amount)).toEqual([20])

    clear()
    expect(read()).toEqual([])
  })

  // TST-029 — REQ-003 AC4. jsdom cannot reload a page, so "reload" is modelled the only honest
  // way available: a fresh module graph. The expense must be gone, and it must never have been
  // persisted — asserting both is what discriminates against a sessionStorage carrier, which
  // would keep every other test green while making the warning false.
  it('TST-029: a reload loses the carried expense, and it was never persisted', async () => {
    remember({ amount: 42.5, category: 'Food', date: '2026-11-10' }, 'unwritable')

    expect(localStorage.getItem('calcapp.expenses')).toBeNull()
    expect(sessionStorage.length).toBe(0)

    vi.resetModules()
    const fresh = await import('../src/pending')

    expect(fresh.read()).toEqual([])
  })

  // RVW-203: the carrier is validated with the reader's predicate, so a malformed object
  // can never reach the renderer.
  it('refuses an expense the reader could not render', () => {
    remember({ amount: 0, category: 'Food', date: '2026-11-10' } as unknown as StoredExpense, 'unwritable')

    expect(read()).toEqual([])
  })
})
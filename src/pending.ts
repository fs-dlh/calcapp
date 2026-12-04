import { isRenderableExpense } from './storage'
import type { StoredExpense } from './storage'

// Why the expense was not stored decides what the warning may promise: a refused write
// ("it will be lost if you reload") is a different claim from a failed read ("kept for this
// session only, nothing was written") — REQ-003 AC1 vs AC5.
export type PendingReason = 'unwritable' | 'unreadable'

export type PendingExpense = {
  expense: StoredExpense
  reason: PendingReason
}

// A LIST of expenses that could not be written, for the life of the page (DEC-029). The slot
// used to hold one, so a second failed add silently destroyed the first — and the failure that
// creates a pending expense (quota) is sticky, which made the loss deterministic.
//
// A module variable has exactly the lifetime REQ-003 needs: it survives in-app navigation and
// dies on reload, which is what the warning promises. Router location state was stripped after
// one render and is what RVW-302 rejected (DEC-024).
let current: PendingExpense[] = []

export function remember(expense: StoredExpense, reason: PendingReason): void {
  // Validated with the same predicate the reader uses, so a malformed carrier can never
  // reach the renderer (RVW-203).
  if (isRenderableExpense(expense)) current = [...current, { expense, reason }]
}

export function read(): readonly PendingExpense[] {
  return current
}

// No argument clears the whole list; an index removes exactly one carried row.
export function clear(index?: number): void {
  current = index === undefined ? [] : current.filter((_, position) => position !== index)
}
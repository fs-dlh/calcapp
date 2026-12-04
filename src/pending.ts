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

// At most one expense that could not be written, for the life of the page. A module
// variable has exactly the lifetime REQ-003 needs: it survives in-app navigation (adding a
// second expense is the likely next action) and dies on reload, which is what the warning
// promises. Router location state was stripped after one render and is what RVW-302
// rejected (DEC-024).
let current: PendingExpense | null = null

export function remember(expense: StoredExpense, reason: PendingReason): void {
  // Validated with the same predicate the reader uses, so a malformed carrier can never
  // reach the renderer (RVW-203).
  current = isRenderableExpense(expense) ? { expense, reason } : null
}

export function read(): PendingExpense | null {
  return current
}

export function clear(): void {
  current = null
}
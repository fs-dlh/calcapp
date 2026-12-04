import { isCategory } from './expense'
import type { ExpenseDraft } from './expense'

export const STORAGE_KEY = 'calcapp.expenses'

// What lives in storage: a draft plus the id the add flow gives it. The id is
// optional because saveExpenses also accepts bare drafts (plan T3), and the read
// guard mirrors the write contract rather than inventing a stricter one.
export type Expense = ExpenseDraft & { id?: string }

// Mirrors the rules validateExpense applies on the way in. The dashboard spreads,
// sorts and formats whatever comes back, so a row it cannot handle is dropped
// instead of being passed on to crash the render.
function isStoredExpense(value: unknown): value is Expense {
  if (typeof value !== 'object' || value === null) return false

  const expense = value as Record<string, unknown>

  return (
    (expense.id === undefined || (typeof expense.id === 'string' && expense.id !== '')) &&
    typeof expense.amount === 'number' &&
    Number.isFinite(expense.amount) &&
    expense.amount > 0 &&
    isCategory(expense.category) &&
    typeof expense.date === 'string' &&
    expense.date.trim() !== ''
  )
}

export function saveExpenses(expenses: readonly ExpenseDraft[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
}

// Ids must work without a secure context: crypto.randomUUID is undefined over plain HTTP and
// in older Safari, where the add flow used to throw (REQ-004 AC1). Uniqueness is checked
// against what is already stored, not assumed from the clock — a timestamp or a per-mount
// counter passes the add and still collides after a reload, and Home deletes every row
// matching an id (REQ-004 AC4, RVW-202).
let sequence = 0

function randomFragment(): string {
  const source = globalThis.crypto
  if (source !== undefined && typeof source.randomUUID === 'function') {
    return source.randomUUID()
  }
  if (source !== undefined && typeof source.getRandomValues === 'function') {
    const bytes = source.getRandomValues(new Uint8Array(16))
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  }
  return ''
}

function candidateId(): string {
  // The sequence makes the id advance even when the clock and the randomness are frozen,
  // so the collision loop below always terminates.
  sequence += 1
  const time = Date.now().toString(36)
  const random = randomFragment()
  const tail = random === '' ? '' : `-${random}`
  return `e${time}-${sequence.toString(36)}${tail}`
}

export function makeId(existing: readonly string[]): string {
  const taken = new Set(existing)
  let id = candidateId()
  while (taken.has(id)) id = candidateId()
  return id
}

export function loadExpenses(): Expense[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return []
  }

  if (!Array.isArray(parsed)) return []

  return parsed.filter(isStoredExpense)
}
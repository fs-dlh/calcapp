import { isCalendarDate, isCategory } from './expense'
import type { ExpenseDraft } from './expense'

export const STORAGE_KEY = 'calcapp.expenses'

// What lives in storage: a draft plus the id the add flow gives it. The id is optional
// because saveExpenses also accepts bare drafts (plan T3).
//
// `classification` is a plain string here, deliberately looser than the write contract:
// the read guard tolerates a value it never validated rather than rejecting the row, and
// narrowing happens at render time in classificationLabel() (REQ-006 AC4, RVW-206).
export type StoredExpense = Omit<ExpenseDraft, 'classification'> & {
  id?: string
  classification?: string
}

// Three states, not two: "readable and empty" is a success and must stay distinguishable
// from "could not read" — treating a parse failure as an empty store is what let the next
// add overwrite the whole history (RVW-201, DEC-022).
//
// `rows` is the parsed array exactly as stored; `expenses` is the renderable view of it.
// Writers append to `rows`, never to `expenses`: rebuilding the key from the filtered view
// deleted every row the guard rejected, which is RVW-201 one level down (RVW-326, DEC-028).
export type ReadResult =
  | { ok: true; expenses: StoredExpense[]; rows: unknown[] }
  | { ok: false; error: 'unreadable' }

// The write side reports instead of throwing, so the caller can keep the expense and warn
// (REQ-003 AC1).
export type WriteResult = { ok: true } | { ok: false; error: 'unwritable' }

// Validates the fields the dashboard cannot render without. A row whose classification is
// absent or unknown is still renderable, so it is kept: losing an expense over a label
// would break REQ-101's zero-loss target.
export function isRenderableExpense(value: unknown): value is StoredExpense {
  if (typeof value !== 'object' || value === null) return false

  const expense = value as Record<string, unknown>

  return (
    (expense.id === undefined || (typeof expense.id === 'string' && expense.id !== '')) &&
    typeof expense.amount === 'number' &&
    Number.isFinite(expense.amount) &&
    expense.amount > 0 &&
    isCategory(expense.category) &&
    typeof expense.date === 'string' &&
    // One definition of "a date this app can count" (DEC-031): the same predicate the write
    // path uses. A padded or non-ISO stored date is therefore not rendered-and-uncounted, it is
    // hidden and reported (REQ-007, DEC-032).
    isCalendarDate(expense.date)
  )
}

// Takes the rows as they came out of the store, not the renderable view: a row this build
// cannot read is still someone's expense (DEC-028).
export function saveExpenses(rows: readonly unknown[]): WriteResult {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows))
    return { ok: true }
  } catch {
    // Quota, private mode, a partitioned origin: the stored value is unchanged.
    return { ok: false, error: 'unwritable' }
  }
}

// Ids must work without a secure context: crypto.randomUUID is undefined over plain HTTP and
// in older Safari, where the add flow used to throw (REQ-004 AC1). Uniqueness is checked
// against what is already stored, not assumed from the clock — a timestamp or a per-mount
// counter passes the add and still collides after a reload. Home deletes by row position now
// (REQ-003 AC7), so a duplicate id no longer deletes two rows — but a duplicate id still makes
// two rows indistinguishable to everything else that keys on it (REQ-004 AC4, RVW-202).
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

// The ids already in the store, taken from the RAW rows: a hidden row's id is still an id, and
// generating against the renderable view could hand out a collision (REQ-004 AC4, DEC-028).
export function existingIds(rows: readonly unknown[]): string[] {
  return rows
    .map((row) => (typeof row === 'object' && row !== null ? (row as { id?: unknown }).id : undefined))
    .filter((id): id is string => typeof id === 'string')
}

export function makeId(existing: readonly string[]): string {
  const taken = new Set(existing)
  let id = candidateId()
  while (taken.has(id)) id = candidateId()
  return id
}

export function loadExpenses(): ReadResult {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { ok: false, error: 'unreadable' }
  }

  if (raw === null) return { ok: true, expenses: [], rows: [] }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, error: 'unreadable' }
  }

  if (!Array.isArray(parsed)) return { ok: false, error: 'unreadable' }

  return { ok: true, expenses: parsed.filter(isRenderableExpense), rows: parsed }
}
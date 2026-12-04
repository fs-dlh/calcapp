import { isCategory } from './expense'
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

// Validates the fields the dashboard cannot render without. A row whose classification is
// absent or unknown is still renderable, so it is kept: losing an expense over a label
// would break REQ-101's zero-loss target.
function isStoredExpense(value: unknown): value is StoredExpense {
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

export function saveExpenses(expenses: readonly StoredExpense[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
}

export function loadExpenses(): StoredExpense[] {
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
export const CATEGORIES = ['Food', 'Transport', 'Housing', 'Leisure', 'Other'] as const

export type Category = (typeof CATEGORIES)[number]

// The six classifications are a closed vocabulary (REQ-006). "once-off" is the default the
// *form* sets; the validator only passes a present, valid value through — it never invents
// one, because a default written here would be indistinguishable from a user's choice.
export const CLASSIFICATIONS = [
  'once-off',
  'daily',
  'weekly',
  'monthly',
  'quarterly',
  'yearly',
] as const

export type Classification = (typeof CLASSIFICATIONS)[number]

export type ExpenseDraft = {
  amount: number
  category: Category
  date: string
  classification?: Classification
}

export type ExpenseInput = {
  amount: number | string
  category: string
  date: string
  classification?: string
}

export type ExpenseField = 'amount' | 'category' | 'date' | 'classification'

export type ValidationResult =
  | { ok: true; value: ExpenseDraft }
  | { ok: false; field: ExpenseField; message: string }

// Shared with src/storage.ts, so reading back what we stored applies the same
// category rule as accepting it in the form.
export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}

// Not exported: the read guard deliberately does NOT apply it (an unknown classification is
// tolerated there rather than rejecting the row), so exporting it would invite that mistake.
function isClassification(value: unknown): value is Classification {
  return typeof value === 'string' && (CLASSIFICATIONS as readonly string[]).includes(value)
}

const LABELS: Record<Classification, string> = {
  'once-off': 'Once-off',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
}

// Total by construction: any input maps to one of the six words and nothing throws, so the
// renderer cannot disagree with the reader about what an unknown value means (REQ-006 AC4,
// REQ-103 AC2 — it is a text label, never a colour or an icon).
export function classificationLabel(value: unknown): string {
  return isClassification(value) ? LABELS[value] : LABELS['once-off']
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

// A date that is merely non-empty is not enough: `10/11/2026` or `2026-02-30` would be stored,
// rendered, and then silently excluded from the total by `date.slice(0, 7)` (RVW-4).
export function isCalendarDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

export function validateExpense(input: ExpenseInput): ValidationResult {
  const amount = typeof input.amount === 'string' ? Number(input.amount) : input.amount

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, field: 'amount', message: 'Amount must be a positive number' }
  }

  if (!isCategory(input.category)) {
    return { ok: false, field: 'category', message: 'Category is required' }
  }

  if (input.date.trim() === '') {
    return { ok: false, field: 'date', message: 'Date is required' }
  }

  if (!isCalendarDate(input.date.trim())) {
    return { ok: false, field: 'date', message: 'Date must be a real date (YYYY-MM-DD)' }
  }

  const classification = input.classification
  // Absent is allowed: rows written before the field existed must stay readable, and the
  // form is always the writer. Present-but-unknown is rejected (REQ-006 AC3).
  if (classification !== undefined && !isClassification(classification)) {
    return {
      ok: false,
      field: 'classification',
      message: 'Classification is not one of the six options',
    }
  }

  // The date is validated trimmed, so it is stored trimmed: returning the raw value let
  // " 2026-11-10 " reach storage, where date.slice(0, 7) then excluded it from the total.
  return {
    ok: true,
    value: {
      amount,
      category: input.category,
      date: input.date.trim(),
      ...(classification === undefined ? {} : { classification }),
    },
  }
}

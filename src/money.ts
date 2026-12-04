import type { ExpenseDraft } from './expense'

export function formatAmount(amount: number): string {
  return `${amount.toFixed(2)} €`
}

// Only two fields are read, so only two are required: the dashboard holds stored rows whose
// `classification` is a plain string (the read side tolerates values it never validated),
// and tightening this signature would force the caller to lie about that.
type Dated = Pick<ExpenseDraft, 'amount' | 'date'>

export function monthTotal(expenses: readonly Dated[], month: string): number {
  return expenses
    .filter((expense) => expense.date.slice(0, 7) === month)
    .reduce((total, expense) => total + expense.amount, 0)
}
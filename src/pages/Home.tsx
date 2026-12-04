import { useEffect, useRef, useState } from 'react'
import { classificationLabel } from '../expense'
import { formatAmount, monthTotal } from '../money'
import { clear, read } from '../pending'
import type { PendingExpense } from '../pending'
import { loadExpenses, saveExpenses } from '../storage'
import type { ReadResult, StoredExpense } from '../storage'

const READ_FAILED =
  'Could not read your saved expenses. Nothing has been deleted. Reloading may help.'
const NOT_SAVED = 'Not saved — this expense is not stored. It will be lost if you reload.'
const NOT_SAVED_UNREADABLE =
  'Not saved — your saved expenses could not be read, so nothing was written. This expense is kept for this session only.'
const NOT_DELETED = 'Not deleted — the browser refused to store the change.'

// "This month" is the current calendar month in local time, matching the dates
// read from the date input.
function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// A carried expense has no stored position (-1), which is what tells the delete handler
// that removing it needs no write at all.
type Row = { expense: StoredExpense; storedIndex: number }

export default function Home() {
  const [result, setResult] = useState<ReadResult>(() => loadExpenses())
  const [pending, setPending] = useState<PendingExpense | null>(() => read())
  const [deleteFailed, setDeleteFailed] = useState(false)

  // One warning at a time, most specific first: a carried expense explains why it is not
  // saved; otherwise the unreadable store is the reason; otherwise a refused delete.
  const alertText =
    pending !== null
      ? pending.reason === 'unreadable'
        ? NOT_SAVED_UNREADABLE
        : NOT_SAVED
      : !result.ok
        ? READ_FAILED
        : deleteFailed
          ? NOT_DELETED
          : null

  const alertRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    // A live region mounted already-populated is not announced. Focusing it makes
    // REQ-103's metric true instead of only its attribute (DEC-025).
    if (alertText !== null) alertRef.current?.focus()
  }, [alertText])

  const rows: Row[] = result.ok
    ? result.expenses.map((expense, storedIndex) => ({ expense, storedIndex }))
    : []
  if (pending !== null) rows.push({ expense: pending.expense, storedIndex: -1 })

  const storedExpenses = result.ok ? result.expenses : []

  const visible = [...rows].sort((a, b) => a.expense.date.localeCompare(b.expense.date) * -1)
  // The total describes storage, so the carried expense is shown but not counted — the
  // warning is what says it is not stored.
  const total = result.ok ? monthTotal(result.expenses, currentMonth()) : null

  function handleDelete(storedIndex: number) {
    // Never stored: removing it is a session-only act. No write is attempted, so no
    // "not deleted" warning can appear (REQ-003 AC1 vs AC6).
    if (storedIndex === -1) {
      clear()
      setPending(null)
      return
    }
    if (!window.confirm('Delete this expense?')) return

    // Rows with a stored position only exist when the read succeeded, so this list is the
    // one the delete operates on — no second state check, and no unreachable guard.
    const remaining = storedExpenses.filter((_, index) => index !== storedIndex)
    const written = saveExpenses(remaining)
    if (!written.ok) {
      setDeleteFailed(true)
      return
    }

    setDeleteFailed(false)
    setResult({ ok: true, expenses: remaining })
  }

  return (
    <main className="app">
      <h1>CalcApp</h1>

      {alertText !== null && (
        <p role="alert" tabIndex={-1} ref={alertRef}>
          {alertText}
        </p>
      )}

      {/* No total at all when the store could not be read: a dimmed 0,00 € is still the
          claim "you have no expenses" (DEC-017, REQ-002 AC4). */}
      {total !== null && <p>Total: {formatAmount(total)}</p>}

      {visible.length === 0 ? (
        total !== null && <p>No expenses yet</p>
      ) : (
        <ul>
          {visible.map((row) => (
            <li key={`${row.expense.id ?? 'no-id'}-${row.storedIndex}`}>
              {row.storedIndex === -1 && 'Not saved '}
              {formatAmount(row.expense.amount)} — {row.expense.category} — {row.expense.date} —{' '}
              {classificationLabel(row.expense.classification)}{' '}
              <button type="button" onClick={() => handleDelete(row.storedIndex)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
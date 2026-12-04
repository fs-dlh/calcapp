import { useRef, useState } from 'react'
import { classificationLabel } from '../expense'
import { formatAmount, monthTotal } from '../money'
import { clear, read } from '../pending'
import type { PendingExpense } from '../pending'
import { existingIds, isRenderableExpense, loadExpenses, makeId, saveExpenses } from '../storage'
import type { ReadResult, StoredExpense } from '../storage'

const READ_FAILED =
  'Could not read your saved expenses. Nothing has been deleted. Reloading may help.'
const NOT_SAVED = 'Not saved — this expense is not stored. It will be lost if you reload.'
const NOT_SAVED_MANY = (count: number) =>
  `${count} expenses are not saved — they are not stored. They will be lost if you reload.`
const NOT_SAVED_UNREADABLE =
  'Not saved — your saved expenses could not be read, so nothing was written. This expense is kept for this session only.'
const NOT_DELETED = 'Not deleted — the browser refused to store the change.'
const HIDDEN = (count: number) =>
  `${count} saved expense${count === 1 ? '' : 's'} could not be shown. ${count === 1 ? 'It is' : 'They are'} still stored.`

const REMOVED = 'Expense removed.'

// "This month" is the current calendar month in local time, matching the dates
// read from the date input.
function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// A carried expense has no stored position; a stored one has no pending position. That is
// what tells the delete handler whether a write is needed at all.
type Row = { expense: StoredExpense; storedIndex: number; pendingIndex: number }

export default function Home() {
  const [result, setResult] = useState<ReadResult>(() => loadExpenses())
  const [pending, setPending] = useState<readonly PendingExpense[]>(() => read())
  const [deleteFailed, setDeleteFailed] = useState(false)
  const [status, setStatus] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  const storedExpenses = result.ok ? result.expenses : []
  const storedRows = result.ok ? result.rows : []
  const hiddenCount = result.ok ? result.rows.length - result.expenses.length : 0

  // Every active cause is shown. A single-winner chain silently dropped the second one — a
  // refused delete under a pending expense was invisible (RVW-338).
  const notices: string[] = []
  const unwritable = pending.filter((entry) => entry.reason === 'unwritable').length
  const unreadable = pending.filter((entry) => entry.reason === 'unreadable').length
  if (unwritable === 1) notices.push(NOT_SAVED)
  if (unwritable > 1) notices.push(NOT_SAVED_MANY(unwritable))
  if (unreadable > 0) notices.push(NOT_SAVED_UNREADABLE)
  if (!result.ok) notices.push(READ_FAILED)
  if (deleteFailed) notices.push(NOT_DELETED)
  if (hiddenCount > 0) notices.push(HIDDEN(hiddenCount))

  const rows: Row[] = []
  if (result.ok) {
    result.expenses.forEach((expense, storedIndex) => {
      rows.push({ expense, storedIndex, pendingIndex: -1 })
    })
  }
  pending.forEach((entry, pendingIndex) => {
    rows.push({ expense: entry.expense, storedIndex: -1, pendingIndex })
  })

  const visible = [...rows].sort((a, b) => b.expense.date.localeCompare(a.expense.date))
  // The total describes storage, so carried expenses are shown but not counted — the warning
  // is what says they are not stored (TST-030).
  // And when every stored row is hidden there is no number to show: `0,00 €` above "could not
  // be shown" is the claim "you have no expenses" (DEC-017), which is what this guard prevents.
  const countsNothing = hiddenCount > 0 && storedExpenses.length === 0
  const total = result.ok && !countsNothing ? monthTotal(result.expenses, currentMonth()) : null

  function announceRemoval() {
    setStatus(REMOVED)
    // The button that had focus is gone; focus the heading rather than letting the browser
    // drop focus to <body> (RVW-346, DEC-030).
    heading.current?.focus()
  }

  // RVW-339 — one action persists a carried expense. The caller passes the stored rows, so this
  // is only reachable when the store is readable: writing after a failed read would replace the
  // whole history (REQ-003 AC5).
  function handleRetry(entry: PendingExpense, storedRows: readonly unknown[], position: number) {
    const ids = existingIds(storedRows)
    const expense =
      entry.expense.id === undefined ? { ...entry.expense, id: makeId(ids) } : entry.expense

    const rows = [...storedRows, expense]
    if (!saveExpenses(rows).ok) return

    clear(position)
    setPending(read())
    setResult({ ok: true, expenses: rows.filter(isRenderableExpense), rows })
    setStatus('Expense saved.')
  }

  function handleDelete(storedIndex: number, pendingIndex: number) {
    // Never stored: removing it is a session-only act. No write is attempted, so no
    // "not deleted" warning can appear (REQ-003 AC1 vs AC6).
    if (pendingIndex >= 0) {
      clear(pendingIndex)
      setPending(read())
      announceRemoval()
      return
    }

    if (!window.confirm('Delete this expense?')) return
    setDeleteFailed(false)

    // Delete by identity into the RAW rows, so a row this build cannot render is preserved
    // rather than dropped by the round-trip (DEC-028). An unknown target yields -1 and the
    // filter removes nothing — no unreachable guard needed.
    const rawIndex = storedRows.indexOf(storedExpenses[storedIndex])
    const remaining = storedRows.filter((_, index) => index !== rawIndex)

    const written = saveExpenses(remaining)
    if (!written.ok) {
      setDeleteFailed(true)
      return
    }

    setResult({ ok: true, expenses: remaining.filter(isRenderableExpense), rows: remaining })
    announceRemoval()
  }

  return (
    <main className="app">
      <h1 ref={heading} tabIndex={-1}>
        CalcApp
      </h1>

      {/* One persistent assertive region, mounted on the first render: a live region created
          already-populated is not announced, so the REGION stays and its TEXT changes. It never
          takes focus (DEC-030). Every active cause is in it, so none is silently dropped. */}
      <p role="alert">{notices.join(' ')}</p>

      {/* Persistent polite region: a removal is announced without stealing focus, and the
          region stays mounted so the next change is announced too (DEC-030). */}
      <p role="status">{status}</p>

      {/* No total at all when the store could not be read: a dimmed 0,00 € is still the
          claim "you have no expenses" (DEC-017, REQ-002 AC4). */}
      {total !== null && <p>Total: {formatAmount(total)}</p>}

      {visible.length === 0 ? (
        total !== null && hiddenCount === 0 && <p>No expenses yet</p>
      ) : (
        <ul>
          {visible.map((row) => (
            <li key={`${row.expense.id ?? 'no-id'}-${row.storedIndex}-${row.pendingIndex}`}>
              {row.pendingIndex >= 0 && 'Not saved '}
              {formatAmount(row.expense.amount)} — {row.expense.category} — {row.expense.date} —{' '}
              {classificationLabel(row.expense.classification)}{' '}
              {row.pendingIndex >= 0 && result.ok && (
                <button
                  type="button"
                  onClick={() => handleRetry(pending[row.pendingIndex], storedRows, row.pendingIndex)}
                >
                  Save
                </button>
              )}{' '}
              <button
                type="button"
                onClick={() => handleDelete(row.storedIndex, row.pendingIndex)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
import { useNavigate } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import { remember } from '../pending'
import { existingIds, loadExpenses, makeId, saveExpenses } from '../storage'
import type { ExpenseDraft } from '../expense'

export default function AddExpense() {
  const navigate = useNavigate()

  // The id is created here, in the submit handler, not during render: StrictMode
  // renders twice in development, and only the handler runs once per submit.
  function handleAdd(draft: ExpenseDraft) {
    const existing = loadExpenses()

    // Never write after a failed read: the add flow is read-modify-write, so writing now
    // would replace the whole history with this one row (REQ-003 AC5, RVW-201).
    if (!existing.ok) {
      remember({ ...draft, id: makeId([]) }, 'unreadable')
      navigate('/')
      return
    }

    // The ids already stored are handed to makeId so a collision is impossible rather than
    // unlikely (REQ-004 AC4). Rows without an id carry nothing to collide with.
    // Against the raw rows, so a new id cannot collide with a row the guard hides (REQ-004 AC4).
    const ids = existingIds(existing.rows)

    const expense = { ...draft, id: makeId(ids) }
    // Appends to the rows as parsed, so a row this build cannot render is not deleted by
    // this add (DEC-028).
    const written = saveExpenses([...existing.rows, expense])

    // A refused write keeps the expense in session state so the dashboard can show it and
    // say plainly that it was not stored (REQ-003 AC1).
    if (!written.ok) remember(expense, 'unwritable')

    navigate('/')
  }

  return (
    <main className="app">
      <h1>Add Expense</h1>
      <ExpenseForm onAdd={handleAdd} />
    </main>
  )
}
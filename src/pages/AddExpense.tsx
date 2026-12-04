import { useNavigate } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import { loadExpenses, makeId, saveExpenses } from '../storage'
import type { ExpenseDraft } from '../expense'

export default function AddExpense() {
  const navigate = useNavigate()

  // The id is created here, in the submit handler, not during render: StrictMode
  // renders twice in development, and only the handler runs once per submit.
  function handleAdd(draft: ExpenseDraft) {
    const stored = loadExpenses()
    // The ids already stored are handed to makeId so a collision is impossible rather than
    // unlikely (REQ-004 AC4). Rows without an id carry nothing to collide with.
    const existingIds = stored
      .map((expense) => expense.id)
      .filter((id): id is string => typeof id === 'string')

    const expense = { ...draft, id: makeId(existingIds) }

    saveExpenses([...stored, expense])
    navigate('/')
  }

  return (
    <main className="app">
      <h1>Add Expense</h1>
      <ExpenseForm onAdd={handleAdd} />
    </main>
  )
}
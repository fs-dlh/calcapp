import { useState } from 'react'
import type { FormEvent } from 'react'
import { CATEGORIES, CLASSIFICATIONS, classificationLabel, validateExpense } from './expense'
import type {
  Category,
  Classification,
  ExpenseDraft,
  ExpenseField,
  ValidationResult,
} from './expense'

type Props = {
  onAdd: (expense: ExpenseDraft) => void
}

type Invalid = Extract<ValidationResult, { ok: false }>

export default function ExpenseForm({ onAdd }: Props) {
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>(CATEGORIES[0])
  const [date, setDate] = useState('')
  // The form is the writer, so the default lives here and not in validateExpense
  // (REQ-006 contract note): a default in the validator would look like a user's choice.
  const [classification, setClassification] = useState<Classification>('once-off')
  const [error, setError] = useState<Invalid | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = validateExpense({ amount, category, date, classification })
    if (!result.ok) {
      setError(result)
      return
    }

    setError(null)
    onAdd(result.value)
  }

  // Absent rather than false on the fields that are fine, so the marker only
  // appears where it means something.
  function ariaInvalid(field: ExpenseField) {
    return error?.field === field ? ('true' as const) : undefined
  }

  return (
    <form onSubmit={handleSubmit}>
      {error !== null && <p role="alert">{error.message}</p>}

      <label>
        Amount
        <input
          type="number"
          step="0.01"
          value={amount}
          aria-invalid={ariaInvalid('amount')}
          onChange={(event) => setAmount(event.target.value)}
        />
      </label>

      <label>
        Category
        <select
          value={category}
          aria-invalid={ariaInvalid('category')}
          onChange={(event) => setCategory(event.target.value as Category)}
        >
          {CATEGORIES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Date
        <input
          type="date"
          value={date}
          aria-invalid={ariaInvalid('date')}
          onChange={(event) => setDate(event.target.value)}
        />
      </label>

      <label>
        Classification
        <select
          value={classification}
          aria-invalid={ariaInvalid('classification')}
          onChange={(event) => setClassification(event.target.value as Classification)}
        >
          {CLASSIFICATIONS.map((value) => (
            <option key={value} value={value}>
              {classificationLabel(value)}
            </option>
          ))}
        </select>
      </label>

      {/* The words above must not be read as a schedule (REQ-006 AC6). */}
      <p>For labelling only — CalcApp does not create future expenses.</p>

      <button type="submit">Add</button>
    </form>
  )
}
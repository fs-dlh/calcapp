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
      // Errors originate here, so the announcement rule belongs here too: move the user to the
      // field rather than leaving focus on the button (RVW-344).
      document.getElementById(`field-${result.field}`)?.focus()
      return
    }

    setError(null)
    onAdd(result.value)
  }

  // Clearing on every change keeps `aria-invalid` truthful: a field that has been corrected
  // must stop claiming to be wrong (RVW-344).
  function edit<T>(setter: (value: T) => void) {
    return (value: T) => {
      setError(null)
      setter(value)
    }
  }

  // Absent rather than false on the fields that are fine, so the marker only
  // appears where it means something.
  function ariaInvalid(field: ExpenseField) {
    return error?.field === field ? ('true' as const) : undefined
  }

  function describedBy(field: ExpenseField) {
    return error?.field === field ? 'form-error' : undefined
  }

  return (
    <form onSubmit={handleSubmit}>
      {error !== null && (
        <p id="form-error" role="alert">
          {error.message}
        </p>
      )}

      <label>
        Amount
        <input
          id="field-amount"
          type="number"
          step="0.01"
          aria-required="true"
          value={amount}
          aria-invalid={ariaInvalid('amount')}
          aria-describedby={describedBy('amount')}
          onChange={(event) => edit(setAmount)(event.target.value)}
        />
      </label>

      <label>
        Category
        <select
          id="field-category"
          value={category}
          aria-invalid={ariaInvalid('category')}
          aria-describedby={describedBy('category')}
          onChange={(event) => edit(setCategory)(event.target.value as Category)}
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
          id="field-date"
          type="date"
          aria-required="true"
          value={date}
          aria-invalid={ariaInvalid('date')}
          aria-describedby={describedBy('date')}
          onChange={(event) => edit(setDate)(event.target.value)}
        />
      </label>

      <label>
        Type
        <select
          id="field-classification"
          value={classification}
          aria-invalid={ariaInvalid('classification')}
          // The <select> cannot produce an invalid value, so this association never has to
          // carry the error id as well — keeping it unconditional avoids an unreachable branch.
          aria-describedby="classification-help"
          onChange={(event) => edit(setClassification)(event.target.value as Classification)}
        >
          {CLASSIFICATIONS.map((value) => (
            <option key={value} value={value}>
              {classificationLabel(value)}
            </option>
          ))}
        </select>
      </label>

      {/* Associates the sentence with the control, so it is heard in forms mode (RVW-343). */}
      <p id="classification-help">For labelling only — CalcApp does not create future expenses.</p>

      <button type="submit">Add</button>
    </form>
  )
}
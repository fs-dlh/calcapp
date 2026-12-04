import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import ExpenseForm from '../src/ExpenseForm'

describe('ExpenseForm', () => {
  it('exposes a labelled amount, category, date and classification field', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    expect(screen.getByLabelText('Amount')).toBeInTheDocument()
    expect(screen.getByLabelText('Category')).toBeInTheDocument()
    expect(screen.getByLabelText('Date')).toBeInTheDocument()
    expect(screen.getByLabelText('Type')).toBeInTheDocument()
  })

  // TST-035 — REQ-006 AC1. The contract change is declared (REQ-102 AC1 permits exactly
  // one this sprint): the draft now carries a classification, and the *form's state* is
  // what defaults it to once-off — validateExpense must not invent one.
  it('TST-035: calls onAdd once with the entered values, once-off by default', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith({
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
      classification: 'once-off',
    })
  })

  // TST-039 (form half) — REQ-006 AC6. The words cannot be read as a schedule, so the
  // helper line sits directly under the control.
  // RVW-343 — the sentence is the only thing stopping "Monthly" being read as a schedule; in
  // forms mode it is skipped unless the control points at it.
  it('RVW-343: associates the labelling-only sentence with the control', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    expect(screen.getByLabelText('Type')).toHaveAttribute('aria-describedby', 'classification-help')
  })

  // RVW-344 — an error must reach the field it belongs to, and must stop claiming the field is
  // wrong once the value is corrected.
  it('RVW-344: focuses the offending field and ties the message to it', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByLabelText('Date')).toHaveFocus()
    expect(screen.getByLabelText('Date')).toHaveAttribute('aria-describedby', 'form-error')
    expect(screen.getByRole('alert')).toHaveTextContent('Date is required')
  })

  it('RVW-344: clears the error when the value is corrected', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByLabelText('Date')).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Date')).not.toHaveAttribute('aria-invalid')
  })

  it('TST-039: says the classification is for labelling only', () => {
    render(<ExpenseForm onAdd={vi.fn()} />)

    expect(
      screen.getByText('For labelling only — CalcApp does not create future expenses.'),
    ).toBeInTheDocument()
  })

  // Submitting an invalid form must say what is wrong: doing nothing at all is
  // the worst possible answer to a click on Add.
  it('reports the first offending field instead of submitting', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Amount must be a positive number')
    expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Date')).not.toHaveAttribute('aria-invalid')
  })

  it('marks the offending field, then clears the message and submits once it is fixed', () => {
    const onAdd = vi.fn()
    render(<ExpenseForm onAdd={onAdd} />)

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Date is required')
    expect(screen.getByLabelText('Date')).toHaveAttribute('aria-invalid', 'true')

    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledTimes(1)
    expect(onAdd).toHaveBeenCalledWith({
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
      classification: 'once-off',
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

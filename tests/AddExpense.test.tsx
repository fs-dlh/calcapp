import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, vi } from 'vitest'
import { routes } from '../src/App'
import { loadExpenses, STORAGE_KEY } from '../src/storage'

// RVW-328: the ids must prove that AddExpense PASSES the stored ids to makeId. Freezing the
// clock is not enough (the sequence and the clock already differ between two adds), so the
// call itself is observed.
const { makeIdCalls } = vi.hoisted(() => ({ makeIdCalls: [] as (readonly string[])[] }))

vi.mock('../src/storage', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/storage')>()
  return {
    ...actual,
    makeId: (existing: readonly string[]) => {
      makeIdCalls.push([...existing])
      return actual.makeId(existing)
    },
  }
})

// Render the real routes at /add inside StrictMode: the double render in
// development must not save the expense twice.
function renderAddPage() {
  const router = createMemoryRouter(routes, { initialEntries: ['/add'] })
  render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  )
}

function storedExpenses() {
  const result = loadExpenses()
  if (!result.ok) throw new Error('expected the store to be readable in this test')
  return result.expenses
}

function fillAndSubmit(values: { amount: string; category?: string; date?: string; classification?: string }) {
  fireEvent.change(screen.getByLabelText('Amount'), { target: { value: values.amount } })
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: values.category ?? 'Food' } })
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: values.date ?? '2026-11-10' } })
  if (values.classification !== undefined) {
    fireEvent.change(screen.getByLabelText('Type'), {
      target: { value: values.classification },
    })
  }
  fireEvent.click(screen.getByRole('button', { name: 'Add' }))
}

describe('add expense flow', () => {
  beforeEach(() => {
    makeIdCalls.length = 0
  })

  // TST-033 — REQ-004 AC4 at flow level. `makeId([])` here would keep every other test green;
  // this one observes the argument and fails.
  it('TST-033: hands the stored ids to makeId', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'a', amount: 1, category: 'Food', date: '2026-11-01' },
        { id: 'b', amount: 2, category: 'Food', date: '2026-11-02' },
      ]),
    )

    renderAddPage()
    fillAndSubmit({ amount: '42.5' })

    expect(makeIdCalls.at(-1)).toEqual(expect.arrayContaining(['a', 'b']))
  })

  it('stores the submitted expense once and returns to the dashboard', () => {
    renderAddPage()

    fillAndSubmit({ amount: '42.5' })

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()

    const stored = storedExpenses()
    expect(stored).toHaveLength(1)
    expect(stored[0]).toEqual({
      id: expect.any(String),
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
      classification: 'once-off',
    })
  })

  // TST-036 — REQ-006 AC2. The chosen classification reaches storage.
  it('TST-036: stores the classification the user chose', () => {
    renderAddPage()

    fillAndSubmit({ amount: '42.5', classification: 'monthly' })

    expect(storedExpenses()).toHaveLength(1)
    expect(storedExpenses()[0]).toMatchObject({
      amount: 42.5,
      date: '2026-11-10',
      classification: 'monthly',
    })
  })

  // TST-033 — REQ-004 AC1/AC2. `crypto.randomUUID` needs a secure context; over plain HTTP
  // or older Safari it is undefined and this flow used to throw. With randomness frozen,
  // only a check against the stored ids keeps two adds apart.
  it('TST-033: adds without crypto.randomUUID, and two adds get different ids', () => {
    vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => bytes.fill(7) })

    renderAddPage()
    fillAndSubmit({ amount: '42.5' })

    const afterFirst = storedExpenses()
    expect(afterFirst).toHaveLength(1)
    expect(typeof afterFirst[0].id).toBe('string')
    expect(afterFirst[0].id).not.toBe('')

    renderAddPage()
    fillAndSubmit({ amount: '10', category: 'Leisure', date: '2026-11-11' })

    const afterSecond = storedExpenses()
    expect(afterSecond).toHaveLength(2)
    expect(afterSecond[0].id).not.toBe(afterSecond[1].id)
  })

  // TST-028 — REQ-003 AC3: a save that lands says nothing. A warning shown on success
  // would be as misleading as a missing warning on failure.
  it('TST-028: shows no warning when the save succeeds', () => {
    renderAddPage()

    fillAndSubmit({ amount: '42.5' })

    // The live region persists across states; a successful save leaves it empty.
    expect(screen.getByRole('alert').textContent).toBe('')
    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
  })

  // TST-030 — REQ-003 AC5. The write is read-modify-write: writing after a failed read
  // would replace the whole history with one row (RVW-201). Nothing may be written, and
  // the warning must not promise the expense is saved.
  it('TST-030: writes nothing when the store could not be read', () => {
    localStorage.setItem(STORAGE_KEY, '{"amount": 42.5')
    const setItem = vi.spyOn(Storage.prototype, 'setItem')

    renderAddPage()
    fillAndSubmit({ amount: '42.5' })

    expect(setItem).not.toHaveBeenCalled()
    // Both notices are true and both are shown: the store could not be read, and this expense
    // is kept for the session only (DEC-028 keeps every active cause visible).
    const alerts = screen.getAllByRole('alert').map((node) => node.textContent ?? '').join(' ')
    expect(alerts).toMatch(/session only/i)
    const rows = screen.getAllByRole('listitem').map((node) => node.textContent ?? '')
    expect(rows.some((text) => text.startsWith('Not saved'))).toBe(true)
  })

  // TST-026 (end to end) — REQ-003 AC1 and TST-040's AC7: the flow itself must populate the
  // carrier, keep the expense visible, keep the classification the user chose, and say the
  // expense was not stored. Testing the dashboard with a carrier is not the same thing.
  it('TST-026: a refused write carries the expense, its classification and the warning', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    renderAddPage()
    fillAndSubmit({ amount: '42.5', classification: 'monthly' })

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()
    const item = screen.getByRole('listitem')
    expect(item).toHaveTextContent('Not saved')
    expect(item).toHaveTextContent('Monthly')
    const alerts = screen.getAllByRole('alert').map((node) => node.textContent ?? '').join(' ')
    expect(alerts).toContain(
      'Not saved — this expense is not stored. It will be lost if you reload.',
    )
  })
})
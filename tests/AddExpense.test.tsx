import { StrictMode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import { routes } from '../src/App'
import { loadExpenses } from '../src/storage'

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

describe('add expense flow', () => {
  it('stores the submitted expense once and returns to the dashboard', () => {
    renderAddPage()

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.getByRole('heading', { name: 'CalcApp' })).toBeInTheDocument()

    const stored = loadExpenses()
    expect(stored).toHaveLength(1)
    expect(stored[0]).toEqual({
      id: expect.any(String),
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
      classification: 'once-off',
    })
  })

  // TST-036 — REQ-006 AC2. The chosen classification reaches storage; it is not a
  // display-only field and not silently reset to the default.
  it('TST-036: stores the classification the user chose', () => {
    renderAddPage()

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.change(screen.getByLabelText('Classification'), { target: { value: 'monthly' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(loadExpenses()).toHaveLength(1)
    expect(loadExpenses()[0]).toMatchObject({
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
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '42.5' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    const afterFirst = loadExpenses()
    expect(afterFirst).toHaveLength(1)
    expect(typeof afterFirst[0].id).toBe('string')
    expect(afterFirst[0].id).not.toBe('')

    renderAddPage()
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Leisure' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-11-11' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add' }))

    const afterSecond = loadExpenses()
    expect(afterSecond).toHaveLength(2)
    expect(afterSecond[0].id).not.toBe(afterSecond[1].id)
  })
})

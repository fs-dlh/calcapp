import { fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import { loadExpenses, saveExpenses } from '../src/storage'
import type { StoredExpense } from '../src/storage'

// Stored expenses carry the id added by the add flow; the list needs it as a key.
// The shape is imported, not redeclared (RVW-12), so a widening in storage.ts cannot
// leave this fixture silently out of date.
type StoredWithId = StoredExpense & { id: string }

function renderDashboard() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

describe('dashboard', () => {
  beforeEach(() => {
    // Freeze the clock so "this month" is always November 2026.
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('lists every expense newest first and totals the current month', () => {
    const stored: StoredWithId[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)

    renderDashboard()

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('42.50 €')
    expect(items[0]).toHaveTextContent('Food')
    expect(items[0]).toHaveTextContent('2026-11-10')
    expect(items[1]).toHaveTextContent('7.50 €')
    expect(items[1]).toHaveTextContent('Transport')
    expect(items[1]).toHaveTextContent('2026-10-05')

    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
  })

  it('says there is nothing to show and totals 0.00 € when there are no expenses', () => {
    renderDashboard()

    expect(screen.getByText('No expenses yet')).toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
  })

// TST-039 (list half) — REQ-006 AC6 and REQ-103 AC2. Each row names its classification
// in words, never by colour or icon alone.
  it('TST-039: shows each classification in words in the list', () => {
    const stored: StoredWithId[] = [
      { id: 'a', amount: 10, category: 'Food', date: '2026-11-02', classification: 'monthly' },
      { id: 'b', amount: 20, category: 'Food', date: '2026-11-03', classification: 'weekly' },
    ]
    saveExpenses(stored)

    renderDashboard()

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Weekly')
    expect(items[1]).toHaveTextContent('Monthly')
  })

  // TST-037 — REQ-006 AC4. A row written before the field existed, or with a value the
  // app never offered, is still shown — rendered as Once-off — and storage is left alone.
  it('TST-037: renders an absent or unknown classification as Once-off, without rewriting it', () => {
    const stored: StoredWithId[] = [
      { id: 'old', amount: 10, category: 'Food', date: '2026-11-02' },
      { id: 'odd', amount: 20, category: 'Food', date: '2026-11-03', classification: 'fortnightly' },
    ]
    saveExpenses(stored)

    renderDashboard()

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Once-off')
    expect(items[1]).toHaveTextContent('Once-off')

    // No coercion, no rewrite: the stored value is what was stored.
    expect(loadExpenses()[1].classification).toBe('fortnightly')
  })

  // TST-038 — REQ-006 AC5. Classification is a label, not arithmetic: the same amount
  // contributes the same money whatever its classification.
  it('TST-038: never changes the monthly total', () => {
    const once: StoredExpense[] = [
      { id: 'a', amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'once-off' },
    ]
    saveExpenses(once)
    const first = renderDashboard()
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
    first.unmount()

    const monthly: StoredExpense[] = [
      { id: 'b', amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'monthly' },
    ]
    saveExpenses(monthly)
    renderDashboard()
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
  })

  // TST-034 — REQ-004 AC3: two rows with different ids delete independently.
  it('TST-034: deletes only the confirmed expense from the list, the total and storage', () => {
    const stored: StoredWithId[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(within(screen.getByText(/Food/)).getByRole('button', { name: 'Delete' }))

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Transport')
    expect(screen.queryByText(/Food/)).not.toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
    expect(loadExpenses()).toEqual([stored[0]])
  })

  it('keeps the list, the total and storage when the deletion is not confirmed', () => {
    const stored: StoredWithId[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(false)

    renderDashboard()

    fireEvent.click(within(screen.getByText(/Food/)).getByRole('button', { name: 'Delete' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
    expect(loadExpenses()).toEqual(stored)
  })
})

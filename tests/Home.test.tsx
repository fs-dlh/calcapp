import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import { routes } from '../src/App'
import { clear, read, remember } from '../src/pending'
import { loadExpenses, saveExpenses, STORAGE_KEY } from '../src/storage'
import type { StoredExpense } from '../src/storage'

// Stored expenses carry the id added by the add flow; the list needs it as a key.
// The shape is imported, not redeclared, so a widening in storage.ts cannot leave this
// fixture silently out of date (RVW-12).
type StoredWithId = StoredExpense & { id: string }

function storedOk(): StoredExpense[] {
  const result = loadExpenses()
  if (!result.ok) throw new Error('expected the store to be readable in this test')
  return result.expenses
}

function renderDashboard(initialEntries = ['/']) {
  const router = createMemoryRouter(routes, { initialEntries })
  const view = render(<RouterProvider router={router} />)
  return { router, ...view }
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

  it('TST-024: says there is nothing to show and totals 0.00 € when there are no expenses', () => {
    renderDashboard()

    expect(screen.getByText('No expenses yet')).toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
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
    expect(storedOk()).toEqual([stored[0]])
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
    expect(storedOk()).toEqual(stored)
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
    expect(storedOk()[1].classification).toBe('fortnightly')
  })

  // TST-038 — REQ-006 AC5. Classification is a label, not arithmetic: the same amount
  // contributes the same money whatever its classification.
  it('TST-038: never changes the monthly total', () => {
    const once: StoredWithId[] = [
      { id: 'a', amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'once-off' },
    ]
    saveExpenses(once)
    const first = renderDashboard()
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
    first.unmount()

    const monthly: StoredWithId[] = [
      { id: 'b', amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'monthly' },
    ]
    saveExpenses(monthly)
    renderDashboard()
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
  })
})

// REQ-002 and REQ-003 — the three failure paths a browser-only app must survive. None of
// them is reachable by clicking, so each is forced here.
describe('dashboard — failure paths', () => {
  const READ_FAILED =
    'Could not read your saved expenses. Nothing has been deleted. Reloading may help.'
  const WRITE_FAILED =
    'Not saved — this expense is not stored. It will be lost if you reload.'

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
    clear()
  })

  // TST-022 — REQ-002 AC1/AC2 and REQ-103 AC1: the message is right, the page renders, and
  // the warning is *announced* (role + focus + tabIndex), not merely inserted.
  it('TST-022: reports a throwing read, still renders, and announces the warning', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    renderDashboard()

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(READ_FAILED)
    // DEC-030: announced through a live region, not focused — focusing a live region
    // commonly double-announces and drops focus to <body> when it unmounts.
    expect(alert).not.toHaveAttribute('tabindex')
    expect(document.activeElement).not.toBe(alert)
    expect(screen.queryByText('No expenses yet')).not.toBeInTheDocument()
  })

  // TST-023 — REQ-002 AC1: unparseable content is the same failure as a throwing read.
  it('TST-023: reports an unparseable store with the same message', () => {
    localStorage.setItem(STORAGE_KEY, '{"amount": 42.5')

    renderDashboard()

    expect(screen.getByRole('alert')).toHaveTextContent(READ_FAILED)
    expect(screen.queryByText('No expenses yet')).not.toBeInTheDocument()
  })

  // TST-025 — REQ-002 AC4 / DEC-017: no total at all. A dimmed or "unavailable" 0,00 € is
  // still the claim "you have no expenses".
  it('TST-025: claims no total when the store cannot be read', () => {
    localStorage.setItem(STORAGE_KEY, '{}')

    renderDashboard()

    expect(screen.queryByText(/Total:/)).not.toBeInTheDocument()
    expect(screen.queryByText('0.00 €')).not.toBeInTheDocument()
  })

  // TST-026 — REQ-003 AC1: the expense survives the refused write, marked, and the marker
  // is text. Deleting that row clears it without attempting a write (nothing to write).
  it('TST-026: keeps a refused expense, marks it Not saved, and clears it on delete', () => {
    remember(
      { amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'monthly' },
      'unwritable',
    )
    const setItem = vi.spyOn(Storage.prototype, 'setItem')
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Not saved')
    expect(screen.getByRole('alert')).toHaveTextContent(WRITE_FAILED)

    fireEvent.click(within(items[0]).getByRole('button', { name: 'Delete' }))

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    // The live region persists (so the next message is announced); its text is now empty.
    expect(screen.getByRole('alert').textContent).toBe('')
    expect(setItem).not.toHaveBeenCalled()
  })

  // TST-027 — REQ-003 AC2 / REQ-103 AC1: the failed-save warning is announced.
  it('TST-027: announces the failed-save warning', () => {
    remember(
      { amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'once-off' },
      'unwritable',
    )

    renderDashboard()

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(/not stored/i)
    expect(document.activeElement).not.toBe(alert)
  })

  // TST-031 — REQ-003 AC6: a refused delete keeps the row, leaves storage alone, and says so.
  it('TST-031: keeps the row when the delete cannot be stored', () => {
    const stored: StoredWithId[] = [
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Not deleted — the browser refused to store the change.')
    expect(document.activeElement).not.toBe(alert)
  })

  // TST-032 — REQ-003 AC7: deletion targets one row by position, never every row with that id.
  it('TST-032: deletes exactly one of two rows that share an id', () => {
    const stored: StoredWithId[] = [
      { id: 'same', amount: 10, category: 'Food', date: '2026-11-02' },
      { id: 'same', amount: 20, category: 'Food', date: '2026-11-03' },
    ]
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(storedOk()).toHaveLength(1)
    expect(screen.getByText('Total: 10.00 €')).toBeInTheDocument()
  })

  // TST-040 (TASK-013 AC7) — the carrier preserves the object shape, so the chosen
  // classification survives a refused write instead of falling back to the default.
  it('TST-040: the carried expense keeps the classification the user chose', () => {
    remember(
      { amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'quarterly' },
      'unwritable',
    )

    renderDashboard()

    expect(screen.getByRole('listitem')).toHaveTextContent('Quarterly')
  })

  // TST-043 — REQ-003 AC1 and the RVW-302 regression: the row survives in-app navigation
  // (a router-state carrier would lose it on the first navigation and blame the reload).
  it('TST-043: the unsaved row survives going to the add page and back', async () => {
    remember(
      { amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'once-off' },
      'unwritable',
    )

    const { router } = renderDashboard()
    expect(screen.getByRole('listitem')).toHaveTextContent('Not saved')

    await act(async () => {
      await router.navigate('/add')
    })
    await act(async () => {
      await router.navigate('/')
    })

    expect(screen.getByRole('listitem')).toHaveTextContent('Not saved')
    expect(screen.getByRole('alert')).toHaveTextContent(WRITE_FAILED)
  })
})
// --- Review fixes: DEC-028 (preserve what cannot be rendered), DEC-029 (carrier list),
// --- DEC-030 (announce, do not steal focus), and the two untested claims RVW-330 named.
describe('dashboard — review fixes', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
    clear()
  })

  // TST-030 (total half) — the carried expense is visible but never counted.
  it('TST-030: shows a carried expense without counting it in the total', () => {
    saveExpenses([{ id: 'a', amount: 10, category: 'Food', date: '2026-11-02' }])
    remember(
      { amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'once-off' },
      'unwritable',
    )

    renderDashboard()

    expect(screen.getByText('Total: 10.00 €')).toBeInTheDocument()
    const rows = screen.getAllByRole('listitem').map((node) => node.textContent ?? '')
    expect(rows.some((text) => text.startsWith('Not saved'))).toBe(true)
  })

  // TST-030 (second half) — an unreadable store still claims no total, even with a carrier.
  it('TST-030: claims no total when the store is unreadable, carried row or not', () => {
    localStorage.setItem(STORAGE_KEY, '{}')
    remember({ amount: 42.5, category: 'Food', date: '2026-11-10' }, 'unreadable')

    renderDashboard()

    expect(screen.queryByText(/Total:/)).not.toBeInTheDocument()
  })

  // TST-026 — REQ-003 AC1 says the marker is at the FRONT of the row.
  it('TST-026: marks the carried row at the front', () => {
    remember({ amount: 42.5, category: 'Food', date: '2026-11-10' }, 'unwritable')

    renderDashboard()

    expect(screen.getByRole('listitem').textContent?.startsWith('Not saved')).toBe(true)
  })

  // DEC-029 / RVW-327 — a second failed save must not destroy the first expense.
  it('TST-026: keeps both expenses when two saves fail', () => {
    remember({ amount: 10, category: 'Food', date: '2026-11-02' }, 'unwritable')
    remember({ amount: 20, category: 'Leisure', date: '2026-11-03' }, 'unwritable')

    renderDashboard()

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('alert')).toHaveTextContent('2 expenses are not saved')
  })

  // DEC-028 / RVW-326 — a row the guard cannot render must survive a delete of another row.
  it('DEC-028: preserves an unrenderable row and says it could not be shown', () => {
    const good = { id: 'good', amount: 42.5, category: 'Food', date: '2026-11-10' }
    const bad = { id: 'bad', amount: 'not-a-number', category: 'Food', date: '2026-11-10' }
    localStorage.setItem(STORAGE_KEY, JSON.stringify([good, bad]))
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByRole('alert')).toHaveTextContent('1 saved expense could not be shown')

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual([bad])
  })

  // DEC-030 — removal is announced politely and focus lands on the heading, not the body.
  it('DEC-030: announces a removal and focuses the heading', () => {
    saveExpenses([{ id: 'a', amount: 10, category: 'Food', date: '2026-11-02' }])
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(screen.getByRole('status')).toHaveTextContent('Expense removed.')
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'CalcApp' }))
  })

  // RVW-338 — a refused delete must not be masked by a pending expense.
  it('TST-031: shows the refused delete even while an expense is pending', () => {
    saveExpenses([{ id: 'a', amount: 10, category: 'Food', date: '2026-11-02' }])
    remember({ amount: 42.5, category: 'Food', date: '2026-11-10' }, 'unwritable')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()
    // The carried row sorts first (newer date); the stored row is the second Delete.
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[1])

    const alerts = screen.getAllByRole('alert').map((node) => node.textContent)
    expect(alerts.join(' ')).toContain('Not saved')
    expect(alerts.join(' ')).toContain('Not deleted')
  })
})

describe('dashboard — hidden rows copy', () => {
  it('DEC-028: pluralises the notice when several stored rows cannot be shown', () => {
    const bad = (id: string) => ({ id, amount: 'not-a-number', category: 'Food', date: '2026-11-10' })
    localStorage.setItem(STORAGE_KEY, JSON.stringify([bad('a'), bad('b')]))

    renderDashboard()

    expect(screen.getByRole('alert')).toHaveTextContent('2 saved expenses could not be shown')
    expect(screen.queryByText('No expenses yet')).not.toBeInTheDocument()
  })
})


// REQ-101 — "nothing this build accepts is silently excluded". The individual cases were
// covered; these are the claim itself, table-driven and at scale.
describe('REQ-101 — nothing accepted is excluded', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('TST-041: every accepted expense appears in the list', () => {
    saveExpenses([
      { amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'once-off' },
      { amount: 7.5, category: 'Transport', date: '2026-11-01' },
      { amount: 12, category: 'Leisure', date: '2026-10-02', classification: 'monthly' },
    ])

    renderDashboard()

    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('TST-042: every in-month accepted expense is counted, and only those', () => {
    saveExpenses([
      { amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'once-off' },
      { amount: 7.5, category: 'Transport', date: '2026-10-31' },
      { amount: 12, category: 'Leisure', date: '2026-11-02', classification: 'monthly' },
    ])

    renderDashboard()

    expect(screen.getByText('Total: 54.50 €')).toBeInTheDocument()
  })

  // Correctness at scale, not speed: jsdom's wall clock says nothing about the browser, so this
  // asserts the list and the sum and deliberately sets no timing threshold (RVW-330's note).
  it(
    'TST-044: 1,000 stored rows render and total correctly',
    () => {
      const rows = Array.from({ length: 1000 }, (_, index) => ({
        id: `row-${index}`,
        amount: 1,
        category: 'Food',
        date: index < 500 ? '2026-11-05' : '2026-10-05',
      }))
      saveExpenses(rows)

      const { container } = renderDashboard()

      expect(container.querySelectorAll('li')).toHaveLength(1000)
      expect(screen.getByText('Total: 500.00 €')).toBeInTheDocument()
    },
    20_000,
  )
})

describe('REQ-006 AC4 — a later add leaves old rows alone', () => {
  it('TST-037: a subsequent add neither drops the old row nor changes its value', () => {
    const stored = [
      { id: 'odd', amount: 20, category: 'Food', date: '2026-11-03', classification: 'fortnightly' },
    ]
    saveExpenses(stored)
    saveExpenses([...stored, { id: 'new', amount: 5, category: 'Food', date: '2026-11-04' }])

    renderDashboard()

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(storedOk().find((expense) => expense.id === 'odd')?.classification).toBe('fortnightly')
  })
})

// RVW-339 / TASK-015 — a carried expense could be read and discarded, but never saved. Once
// storage recovers, the only way to persist it was to retype it exactly, which also left a
// duplicate ghost row behind.
describe('dashboard — retry a carried expense', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
    clear()
  })

  it('RVW-339: saves the carried expense with one action', () => {
    saveExpenses([{ id: 'existing', amount: 5, category: 'Food', date: '2026-11-01' }])
    remember({ amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'monthly' }, 'unwritable')

    renderDashboard()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    const rows = screen.getAllByRole('listitem').map((node) => node.textContent ?? '')
    expect(rows.some((text) => text.startsWith('Not saved'))).toBe(false)
    expect(rows[0]).toContain('Monthly')
    expect(screen.getByRole('status')).toHaveTextContent('Expense saved.')
    // The stored row survives, and the carried one joins it with an id of its own.
    expect(storedOk()).toHaveLength(2)
    expect(storedOk()).toContainEqual({
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
      classification: 'monthly',
      id: expect.any(String),
    })
    expect(read()).toEqual([])
  })

  it('RVW-339: keeps the expense carried when the retry also fails', () => {
    // Carried with an id already (the add flow always assigns one) — the other branch.
    remember({ id: 'carried', amount: 42.5, category: 'Food', date: '2026-11-10' }, 'unwritable')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    renderDashboard()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByRole('listitem')).toHaveTextContent('Not saved')
    expect(screen.getByRole('alert')).toHaveTextContent(/not stored/i)
    expect(read()).toHaveLength(1)
  })

  // Saving after a failed read would replace the whole history with one row (REQ-003 AC5),
  // so the action must not be offered in that state at all.
  it('RVW-339: offers no Save action while the store cannot be read', () => {
    localStorage.setItem(STORAGE_KEY, '{"amount": 42.5')
    remember({ amount: 42.5, category: 'Food', date: '2026-11-10' }, 'unreadable')

    renderDashboard()

    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument()
  })
})

// REQ-007 — a stored row this build cannot count is REPORTED, never silently omitted.
// Before 46633e5 / a86db22, `isRenderableExpense` accepted any non-empty date: a row stored as
// `10/11/2026` rendered in the list and was excluded from the total by `date.slice(0, 7)`.
// These tests pin the repaired behaviour (DEC-031/DEC-032); none of them asserts the old one.
describe('REQ-007 — an uncountable stored row', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('TST-045: reports it, does not list it, and does not count it', () => {
    // Both rows fall in the displayed month, so a leak into the total would be visible.
    saveExpenses([
      { id: 'good', amount: 10, category: 'Food', date: '2026-11-02' },
      { id: 'bad', amount: 42.5, category: 'Food', date: '10/11/2026' },
    ])

    renderDashboard()

    expect(screen.getByRole('alert')).toHaveTextContent('1 saved expense could not be shown')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Total: 10.00 €')).toBeInTheDocument()
  })

  it('TST-046: preserves it and counts it exactly', () => {
    const rows = [
      { id: 'good', amount: 10, category: 'Food', date: '2026-11-02' },
      { id: 'bad-1', amount: 20, category: 'Food', date: '10/11/2026' },
      { id: 'bad-2', amount: 30, category: 'Food', date: '2026-13-01' },
    ]
    saveExpenses(rows)

    renderDashboard()

    expect(screen.getByRole('alert')).toHaveTextContent('2 saved expenses could not be shown')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    // Nothing was rewritten, dropped or reordered.
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual(rows)
  })

  it('TST-047: stays silent when every row is countable', () => {
    saveExpenses([{ id: 'good', amount: 10, category: 'Food', date: '2026-11-02' }])

    renderDashboard()

    // Positive control: silence means "nothing hidden", not "nothing rendered".
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Total: 10.00 €')).toBeInTheDocument()
    expect(screen.getByRole('alert').textContent).toBe('')
  })

  it('TST-047: stays silent on an empty store', () => {
    renderDashboard()

    expect(screen.getByText('No expenses yet')).toBeInTheDocument()
    expect(screen.getByRole('alert').textContent).toBe('')
  })

  // TST-048 — DEC-010 declines to REPAIR a padded legacy row; REQ-007 declines to stay SILENT.
  // Both uncountable shapes sit in ONE fixture with a countable row, so a special case for
  // either of them breaks the assertion rather than passing it.
  it('TST-048: treats a padded legacy row exactly like a non-ISO one', () => {
    const rows = [
      { id: 'good', amount: 10, category: 'Food', date: '2026-11-02' },
      { id: 'padded', amount: 42.5, category: 'Food', date: ' 2026-11-10 ' },
      { id: 'non-iso', amount: 7.5, category: 'Food', date: '10/11/2026' },
    ]
    saveExpenses(rows)

    renderDashboard()

    expect(screen.getByRole('alert')).toHaveTextContent('2 saved expenses could not be shown')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Total: 10.00 €')).toBeInTheDocument()
    // "Preserved" is part of AC4, not an inference from another test.
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual(rows)
  })

  // DEC-017 through the new door: no total at all when nothing is countable.
  it('REQ-007: claims no total when every stored row is hidden', () => {
    saveExpenses([{ id: 'padded', amount: 42.5, category: 'Food', date: ' 2026-11-10 ' }])

    renderDashboard()

    expect(screen.getByRole('alert')).toHaveTextContent('1 saved expense could not be shown')
    expect(screen.queryByText(/Total:/)).not.toBeInTheDocument()
  })
})

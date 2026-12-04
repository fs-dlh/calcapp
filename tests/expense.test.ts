import { CATEGORIES, validateExpense } from '../src/expense'

describe('CATEGORIES', () => {
  it('is the fixed list from the plan', () => {
    expect(CATEGORIES).toEqual(['Food', 'Transport', 'Housing', 'Leisure', 'Other'])
  })
})

describe('validateExpense', () => {
  it('accepts a valid expense', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '2026-11-10' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

  it('normalises an amount given as a string', () => {
    const result = validateExpense({ amount: '42.5', category: 'Food', date: '2026-11-10' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

// TST-001 — REQ-001 AC1. Before a86db22 the date was *checked* trimmed and *returned* untrimmed,
  // so " 2026-11-10 " was stored and silently excluded from the month total by
  // `date.slice(0, 7)` (RVW-3). The test stays as the regression anchor for that repair.
  it('TST-001: returns the date trimmed', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: ' 2026-11-10 ' })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10' },
    })
  })

// TST-002 — REQ-006 AC3. The vocabulary is closed: a value that is *present* and not
  // one of the six is rejected. The form's <select> cannot produce a seventh value, so
  // this is a direct call — the same site as the "Rent" category case below.
  it.each(['fortnightly', 'Monthly', ''])(
    'TST-002: rejects the classification %j',
    (classification) => {
      const result = validateExpense({
        amount: 42.5,
        category: 'Food',
        date: '2026-11-10',
        classification,
      })

      expect(result.ok).toBe(false)
      if (!result.ok) expect(result.field).toBe('classification')
    },
  )

  it('TST-002: passes a valid classification through untouched', () => {
    const result = validateExpense({
      amount: 42.5,
      category: 'Food',
      date: '2026-11-10',
      classification: 'monthly',
    })

    expect(result).toEqual({
      ok: true,
      value: { amount: 42.5, category: 'Food', date: '2026-11-10', classification: 'monthly' },
    })
  })

  // REQ-006's contract note: validateExpense never invents a classification. The form is
  // the writer; the validator only passes a present value through or rejects it.
  it('TST-002: invents no classification when none is given', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '2026-11-10' })

    expect(result.ok).toBe(true)
    if (result.ok) expect('classification' in result.value).toBe(false)
  })

// TST-010 — REQ-102 AC1 protects the amount rule. No requirement states a boundary, so the
  // rule is named here instead of living only as an inherited assertion.
  it.each([0, -0.01, -1, Number.NaN, Number.POSITIVE_INFINITY, 'abc'])(
    'TST-010: rejects the amount %j',
    (amount) => {
      const result = validateExpense({ amount, category: 'Food', date: '2026-11-10' })

      expect(result.ok).toBe(false)
      if (!result.ok) expect(result.message).toMatch(/amount/i)
    },
  )

  it('rejects an empty category', () => {
    const result = validateExpense({ amount: 42.5, category: '', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/category/i)
  })

  it('rejects a category outside the fixed list', () => {
    const result = validateExpense({ amount: 42.5, category: 'Rent', date: '2026-11-10' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/category/i)
  })

  // RVW-4 / TASK-002 — the date is not merely non-empty: it must be a real calendar date.
  // Today `10/11/2026` is accepted, stored, rendered, and then silently excluded from the
  // total by `date.slice(0, 7)` — the same silent loss the sprint set out to remove.
  it.each(['10/11/2026', '2026-13-01', '2026-02-30', '2026-11-1', 'not-a-date'])(
    'RVW-4: rejects the date %j',
    (date) => {
      const result = validateExpense({ amount: 42.5, category: 'Food', date })

      expect(result.ok).toBe(false)
      if (!result.ok) {
        expect(result.field).toBe('date')
        expect(result.message).toMatch(/date/i)
      }
    },
  )

  it('RVW-4: still accepts a real calendar date', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '2026-02-28' })

    expect(result.ok).toBe(true)
  })

  it('rejects an empty date', () => {
    const result = validateExpense({ amount: 42.5, category: 'Food', date: '' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/date/i)
  })

  it('reports the first offending field, amount before category', () => {
    const result = validateExpense({ amount: 0, category: '', date: '' })

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.message).toMatch(/amount/i)
  })
})

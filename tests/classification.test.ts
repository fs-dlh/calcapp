import { CLASSIFICATIONS, classificationLabel } from '../src/expense'

// TST-008 — REQ-006 AC4/AC6 and REQ-103 AC2. Tolerance lives in one total function:
// every input maps to one of the six display words and nothing throws, so the reader and
// the renderer cannot disagree about what an unknown value means.
//
// RED today: `expense.ts` exports neither symbol, so this file fails to load. That is the
// "the function is missing" kind of red — the intended one for a new capability.
describe('classificationLabel', () => {
  it('TST-008: names each classification in words, capitalised', () => {
    expect(CLASSIFICATIONS).toEqual([
      'once-off',
      'daily',
      'weekly',
      'monthly',
      'quarterly',
      'yearly',
    ])

    expect(CLASSIFICATIONS.map((value) => classificationLabel(value))).toEqual([
      'Once-off',
      'Daily',
      'Weekly',
      'Monthly',
      'Quarterly',
      'Yearly',
    ])
  })

  it('TST-008: maps anything absent or unknown to Once-off instead of throwing', () => {
    expect(classificationLabel(undefined)).toBe('Once-off')
    expect(classificationLabel(null)).toBe('Once-off')
    expect(classificationLabel(42)).toBe('Once-off')
    expect(classificationLabel('')).toBe('Once-off')
    expect(classificationLabel('fortnightly')).toBe('Once-off')
  })
})
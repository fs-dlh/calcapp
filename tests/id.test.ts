import { vi } from 'vitest'
import { makeId } from '../src/storage'

// TST-006 / TST-007 — REQ-004. `crypto.randomUUID` requires a secure context: over plain
// HTTP or in older Safari it is `undefined` and the add flow threw. The replacement must
// (a) exist without it, and (b) consult the ids already stored — a clock or a per-mount
// counter passes (a) and still collides after a reload (RVW-202).
describe('makeId', () => {
  it('TST-007: returns a non-empty id when crypto.randomUUID is unavailable', () => {
    vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => bytes.fill(7) })

    const id = makeId([])

    expect(typeof id).toBe('string')
    expect(id.length).toBeGreaterThan(0)
  })

  it('TST-007: returns an id even when there is no crypto at all', () => {
    vi.stubGlobal('crypto', undefined)

    expect(makeId([]).length).toBeGreaterThan(0)
  })

  // The hard case, and the one the requirement names: randomness and the clock are both
  // frozen, and the store already holds rows. Only a check against `existing` can satisfy it.
  //
  // The first version of this test generated 50 ids and found them unique — which proved
  // nothing, because the sequence counter alone makes them unique. The coverage report showed
  // the retry line never executed. This version forces the collision the requirement describes:
  // re-import the module (sequence back to 0), with the first id already stored.
  it('TST-006: a re-imported module never reissues a stored id', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
    vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => bytes.fill(7) })

    // Reset first, so this instance also starts at sequence 0: two fresh instances with the
    // same frozen clock and randomness produce the same first candidate.
    vi.resetModules()
    const firstModule = await import('../src/storage')
    const first = firstModule.makeId([])

    vi.resetModules()
    const reloaded = await import('../src/storage')
    const second = reloaded.makeId([first])

    // Both module instances start at sequence 0 with the same frozen clock and randomness,
    // so `second` would be identical to `first` without the check against `existing`.
    expect(second).not.toBe(first)
    expect(second.length).toBeGreaterThan(0)

    vi.useRealTimers()
  })

  it('TST-006: fifty ids in a row are all different', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
    vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => bytes.fill(7) })

    const existing: string[] = []
    for (let i = 0; i < 50; i += 1) {
      const id = makeId(existing)

      expect(existing).not.toContain(id)
      existing.push(id)
    }

    expect(new Set(existing).size).toBe(50)

    vi.useRealTimers()
  })
})
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return walk(path)
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : []
  })
}

// TST-054 — REQ-004's guarantee. Id generation must go through makeId, so the fallback and
// the collision check cannot be bypassed by a future call site that reaches for
// crypto.randomUUID directly again.
//
// Tool substitution, disclosed: the strategy named an eslint `no-restricted-properties`
// rule, which would need an override for storage.ts (where makeId legitimately calls it).
// This static scan states the same rule in 10 lines and runs in the suite.
describe('policy: id generation', () => {
  it('TST-054: only storage.ts calls crypto.randomUUID', () => {
    const offenders = walk('src')
      .filter((file) => !file.endsWith('storage.ts'))
      .filter((file) => readFileSync(file, 'utf8').includes('crypto.randomUUID'))

    expect(offenders).toEqual([])
  })
})
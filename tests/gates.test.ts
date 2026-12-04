import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// REQ-104 (b) and (c) — the two gates that run as scripts. Each is exercised the way CI runs
// it: as a child process whose exit code is the verdict. A gate that cannot fail is a message.

function run(script: string, env: Record<string, string> = {}) {
  return spawnSync(process.execPath, [script], {
    cwd: process.cwd(),
    env: { ...process.env, ...env },
    encoding: 'utf8',
  })
}

describe('bundle gate', () => {
  let dir: string

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'bundle-'))
  })

  it('TST-051: passes when the summed gzip size is exactly the budget', () => {
    writeFileSync(join(dir, 'a.js'), 'console.log(1)')
    const size = gzipSync(Buffer.from('console.log(1)'), { level: 9 }).length

    const result = run('scripts/check-bundle-size.mjs', {
      BUNDLE_DIR: dir,
      BUNDLE_BUDGET: String(size),
    })

    expect(result.status).toBe(0)
    expect(result.stdout).toContain(`${size} B gzip`)
  })

  it('TST-051: fails, names every file and prints each size when over budget', () => {
    writeFileSync(join(dir, 'a.js'), 'console.log(1)')
    writeFileSync(join(dir, 'b.js'), 'console.log(2)')

    const result = run('scripts/check-bundle-size.mjs', { BUNDLE_DIR: dir, BUNDLE_BUDGET: '10' })

    expect(result.status).toBe(1)
    expect(result.stdout).toContain('a.js')
    expect(result.stdout).toContain('b.js')
    expect(result.stderr).toMatch(/Bundle budget exceeded/)
  })

  it('TST-051: fails when there is nothing to measure', () => {
    const empty = mkdtempSync(join(tmpdir(), 'bundle-empty-'))

    const result = run('scripts/check-bundle-size.mjs', { BUNDLE_DIR: empty })

    expect(result.status).toBe(1)
    expect(result.stderr).toMatch(/did the build run/i)
  })
})

describe('runtime advisory gate', () => {
  let dir: string

  function fixture(name: string, content: string) {
    const path = join(dir, name)
    writeFileSync(path, content)
    return path
  }

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'audit-'))
  })

  afterAll(() => {
    // The temp fixtures are disposable; the suite is rerun from scratch elsewhere.
    expect(dir).toBeTruthy()
  })

  it('TST-052: blocks a high production advisory and names the package', () => {
    const path = fixture('high.json', JSON.stringify({ vulnerabilities: { leftpad: { severity: 'high' } } }))

    const result = run('scripts/audit-runtime.mjs', { AUDIT_FIXTURE: path })

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('leftpad')
    expect(result.stderr).toMatch(/high/)
  })

  it('TST-052: blocks a critical production advisory', () => {
    const path = fixture(
      'critical.json',
      JSON.stringify({ vulnerabilities: { 'left-pad-2': { severity: 'critical' } } }),
    )

    const result = run('scripts/audit-runtime.mjs', { AUDIT_FIXTURE: path })

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('left-pad-2')
  })

  it('TST-052: stays green when the worst severity is moderate', () => {
    const path = fixture('moderate.json', JSON.stringify({ vulnerabilities: { ws: { severity: 'moderate' } } }))

    const result = run('scripts/audit-runtime.mjs', { AUDIT_FIXTURE: path })

    expect(result.status).toBe(0)
    expect(result.stdout).toMatch(/Audit clean/)
  })

  it('TST-052: stays green with a warning when the registry cannot be read', () => {
    const path = fixture('garbage.json', 'this is not JSON')

    const result = run('scripts/audit-runtime.mjs', { AUDIT_FIXTURE: path })

    expect(result.status).toBe(0)
    expect(result.stderr).toMatch(/unreachable|not a finding/i)
  })

  // DEC-007 — dev-only advisories stay tolerated. The way that is true is that the wrapper
  // asks npm to walk the production tree only; a behavioural fixture cannot prove it,
  // because npm never reports what it was told to omit.
  it('TST-052: reads the production tree only (DEC-007)', () => {
    const source = readFileSync('scripts/audit-runtime.mjs', 'utf8')

    expect(source).toContain("'--omit=dev'")
  })
})
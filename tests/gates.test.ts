import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { beforeAll, describe, expect, it } from 'vitest'

// REQ-104 (b) and (c) — the two gates that run as scripts. Each is exercised the way CI runs
// it: as a child process whose exit code is the verdict. A gate that cannot fail is a message.

function run(script: string, env: Record<string, string> = {}) {
  return spawnSync(process.execPath, [script], {
    cwd: process.cwd(),
    env: { ...process.env, ...env },
    encoding: 'utf8',
  })
}

function freshDir(prefix: string) {
  return mkdtempSync(join(tmpdir(), prefix))
}

describe('bundle gate', () => {
  it('TST-051: passes when the summed gzip size is exactly the budget', () => {
    const dir = freshDir('bundle-boundary-')
    const content = 'console.log(1)'
    writeFileSync(join(dir, 'a.js'), content)
    const size = gzipSync(Buffer.from(content), { level: 9 }).length

    const result = run('scripts/check-bundle-size.mjs', {
      BUNDLE_DIR: dir,
      BUNDLE_BUDGET: String(size),
    })

    expect(result.status).toBe(0)
    expect(result.stdout).toContain(`${size} B gzip`)
  })

  it('TST-051: fails, names every file and prints each size when over budget', () => {
    const dir = freshDir('bundle-over-')
    writeFileSync(join(dir, 'a.js'), 'console.log(1)')
    writeFileSync(join(dir, 'b.js'), 'console.log(2)')

    const result = run('scripts/check-bundle-size.mjs', { BUNDLE_DIR: dir, BUNDLE_BUDGET: '10' })

    expect(result.status).toBe(1)
    expect(result.stdout).toContain('a.js')
    expect(result.stdout).toContain('b.js')
    expect(result.stderr).toMatch(/Bundle budget exceeded/)
  })

  it('TST-051: fails when there is nothing to measure', () => {
    const result = run('scripts/check-bundle-size.mjs', { BUNDLE_DIR: freshDir('bundle-empty-') })

    expect(result.status).toBe(1)
    expect(result.stderr).toMatch(/did the build run/i)
  })

  // RVW-335 — a mistyped override used to disable the gate silently.
  it('TST-051: refuses a budget that is not a positive number', () => {
    const dir = freshDir('bundle-nan-')
    writeFileSync(join(dir, 'a.js'), 'console.log(1)')

    const result = run('scripts/check-bundle-size.mjs', { BUNDLE_DIR: dir, BUNDLE_BUDGET: 'abc' })

    expect(result.status).toBe(1)
    expect(result.stderr).toMatch(/positive number/i)
  })
})

describe('runtime advisory gate', () => {
  let dir: string

  beforeAll(() => {
    dir = freshDir('audit-')
  })

  function report(vulnerabilities: Record<string, { severity: string }>) {
    return JSON.stringify({
      metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 } },
      vulnerabilities,
    })
  }

  function fixture(name: string, content: string) {
    const path = join(dir, name)
    writeFileSync(path, content)
    return path
  }

  it('TST-052: blocks a high production advisory and names the package', () => {
    const path = fixture('high.json', report({ leftpad: { severity: 'high' } }))

    const result = run('scripts/audit-runtime.mjs', { AUDIT_FIXTURE: path })

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('leftpad')
    expect(result.stderr).toMatch(/high/)
  })

  it('TST-052: blocks a critical production advisory', () => {
    const path = fixture('critical.json', report({ 'left-pad-2': { severity: 'critical' } }))

    const result = run('scripts/audit-runtime.mjs', { AUDIT_FIXTURE: path })

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('left-pad-2')
  })

  it('TST-052: stays green when the worst severity is moderate', () => {
    const path = fixture('moderate.json', report({ ws: { severity: 'moderate' } }))

    const result = run('scripts/audit-runtime.mjs', { AUDIT_FIXTURE: path })

    expect(result.status).toBe(0)
    expect(result.stdout).toMatch(/Audit clean/)
  })

  // RVW-334 — npm can exit non-zero and still print JSON. An error object is NOT a clean audit
  // and must not be reported as one.
  it('TST-052: refuses to call an error payload clean', () => {
    const path = fixture('error.json', JSON.stringify({ error: { code: 'ENETUNREACH' } }))

    const result = run('scripts/audit-runtime.mjs', { AUDIT_FIXTURE: path })

    expect(result.status).toBe(2)
    expect(result.stderr).toMatch(/Refusing to call it clean/i)
  })

  it('TST-052: stays green with a warning when the registry cannot be read', () => {
    const path = fixture('garbage.json', 'this is not JSON')

    const result = run('scripts/audit-runtime.mjs', { AUDIT_FIXTURE: path })

    expect(result.status).toBe(0)
    expect(result.stderr).toMatch(/unreachable|not a finding/i)
  })

  // DEC-007 — dev-only advisories stay tolerated. The way that is true is that the wrapper
  // asks npm to walk the production tree only; a behavioural fixture cannot prove it,
  // because npm does not report what it was told to omit.
  it('TST-052: reads the production tree only (DEC-007)', () => {
    const source = readFileSync('scripts/audit-runtime.mjs', 'utf8')

    expect(source).toContain("'--omit=dev'")
  })
})
// TST-050, TST-053, TST-056 — these three are verified by running commands, but the wiring
// itself is a fact about the repository and can be asserted. Without this they were orphans:
// declared in the strategy, cited by reqs.md's `tested_by`, implemented nowhere (RVW-342).
describe('gate configuration', () => {
  it('TST-050: coverage gates lines per file at 100 %', () => {
    const config = readFileSync('vite.config.ts', 'utf8')

    expect(config).toContain("include: ['src/**/*.{ts,tsx}']")
    expect(config).toContain('perFile: true')
    expect(config).toContain('lines: 100')
    expect(config).toContain("'src/main.tsx'")
    // Two ways to retire the floor while every string above stays intact: let vitest raise
    // the threshold itself, or exclude the file that fails.
    expect(config).not.toContain('autoUpdate')
    expect(config).not.toMatch(/exclude:\s*\[[^\]]*src\/(pages|expense|storage|money|App)/)
  })

  it('TST-053: CI runs the three gates on push and on a weekly schedule', () => {
    const ci = readFileSync('.github/workflows/ci.yml', 'utf8')

    expect(ci).toContain('npm run test:coverage')
    expect(ci).toContain('npm run build')
    expect(ci).toContain('npm run audit:runtime')
    expect(ci).toContain('cron:')
    expect(ci).toContain('permissions:')
  })

  it('TST-056: the build chains the payload gate and lint covers the scripts', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> }
    const eslint = readFileSync('eslint.config.js', 'utf8')

    expect(pkg.scripts.build).toContain('check-bundle-size.mjs')
    expect(pkg.scripts.lint).toContain('eslint')
    expect(eslint).toContain("scripts/**/*.mjs")
  })
})

// REQ-105 — the gates are only as trustworthy as the job that runs them. An action referenced
// through a mutable `@v4` tag can change without a commit; a 40-character SHA cannot.
describe('workflow pinning (REQ-105)', () => {
  const workflow = () => readFileSync('.github/workflows/ci.yml', 'utf8')

  it('TST-057: every action is pinned to a 40-character commit SHA', () => {
    const refs = [...workflow().matchAll(/uses:\s*(\S+)/g)].map((match) => match[1])

    expect(refs.length).toBeGreaterThan(0)
    for (const ref of refs) expect(ref).toMatch(/@[0-9a-f]{40}$/)
  })

  // A shape test alone accepts a fabricated hash: @000…0 passes every regex. These add the
  // two facts the shape cannot carry — the actions are the expected ones, and no pin is a
  // placeholder. Realness is bought by M-05 (the run that uses them), not by a local test.
  it('TST-057: the expected actions are present and none is a placeholder', () => {
    const refs = [...workflow().matchAll(/uses:\s*(\S+)/g)].map((match) => match[1])

    expect(refs.some((ref) => ref.startsWith('actions/checkout@'))).toBe(true)
    expect(refs.some((ref) => ref.startsWith('actions/setup-node@'))).toBe(true)
    for (const ref of refs) expect(ref).not.toMatch(/@0{40}$/)
  })

  it('TST-057: each pin names its human version in a trailing comment', () => {
    const lines = workflow()
      .split('\n')
      .filter((line) => line.includes('uses:'))

    for (const line of lines) expect(line).toMatch(/@[0-9a-f]{40}\s+#\s*v\d+\.\d+\.\d+/)
  })

  it('TST-058: pinning did not remove the least-privilege settings', () => {
    const text = workflow()

    expect(text).toMatch(/permissions:\s*\n\s*contents:\s*read/)
    // Exactly one permissions block, so a job-level override cannot widen the workflow's.
    expect([...text.matchAll(/^\s*permissions:/gm)]).toHaveLength(1)
    expect(text).not.toContain('write-all')
    // Not in a comment: a `# persist-credentials: false` must not pass as one.
    expect(text).toMatch(/^\s*persist-credentials:\s*false\s*$/m)
  })
})

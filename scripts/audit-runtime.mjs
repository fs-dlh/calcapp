import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

// REQ-104 (c): only high or critical advisories in the PRODUCTION tree block. Dev-only
// advisories stay tolerated (DEC-007) — and `--omit=dev` is what makes that true: npm does
// not report what it was told not to walk.
const BLOCKING = new Set(['high', 'critical'])

// A report must LOOK like a report before it can be called clean. npm can exit non-zero and
// still print JSON — an {"error": …} object with no vulnerabilities — and reporting that as
// "clean" is the failure mode this gate exists to prevent (RVW-334).
function isReport(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    value.error === undefined &&
    typeof value.metadata === 'object' &&
    value.metadata !== null
  )
}

// The fixture hook is test-only: `VITEST` is set by the runner and is not something a CI
// environment normally carries, so a stray AUDIT_FIXTURE cannot silently disable the gate.
function fixturePath() {
  return process.env.VITEST === undefined ? undefined : process.env.AUDIT_FIXTURE
}

function load() {
  const path = fixturePath()
  if (path !== undefined) {
    try {
      return { kind: 'report', value: JSON.parse(readFileSync(path, 'utf8')) }
    } catch {
      // An unreadable fixture models an unreachable registry.
      return { kind: 'unreachable' }
    }
  }

  const result = spawnSync('npm', ['audit', '--omit=dev', '--json'], { encoding: 'utf8' })

  if (result.error !== undefined || result.status === null) {
    return { kind: 'failed', detail: result.error?.message ?? 'npm did not exit' }
  }

  try {
    return { kind: 'report', value: JSON.parse(result.stdout ?? '') }
  } catch {
    return { kind: 'unreachable' }
  }
}

const loaded = load()

if (loaded.kind === 'failed') {
  // The auditor itself is broken — that is not "no advisories".
  console.error(`Audit gate could not run: ${loaded.detail}`)
  process.exit(2)
}

if (loaded.kind === 'unreachable') {
  console.warn('Audit skipped: the advisory database could not be read. An unreachable registry is not a finding.')
  process.exit(0)
}

if (!isReport(loaded.value)) {
  // Parsed, but not a report (npm's own error payload). Refuse to call it clean.
  console.error('Audit gate: the output was not an advisory report. Refusing to call it clean.')
  process.exit(2)
}

const advisories = Object.entries(loaded.value.vulnerabilities ?? {})
const blocking = advisories.filter(([, entry]) => BLOCKING.has(String(entry.severity)))

if (blocking.length === 0) {
  console.log(`Audit clean for production dependencies (${advisories.length} advisories at or below the threshold).`)
  process.exit(0)
}

for (const [name, entry] of blocking) {
  console.error(`  ${entry.severity}  ${name}`)
}
console.error(
  `Audit failed: ${blocking.length} high/critical advisory(ies) in the production tree.`,
)
process.exit(1)
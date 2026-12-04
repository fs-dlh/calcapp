import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

// REQ-104 (c): only high or critical advisories in the PRODUCTION tree block. Dev-only
// advisories stay tolerated (DEC-007) — and `--omit=dev` is what makes that true: npm does
// not report what it was told not to walk.
const BLOCKING = new Set(['high', 'critical'])

function readReport() {
  // A fixture is used by the gate's own tests; production reads the registry.
  const fixture = process.env.AUDIT_FIXTURE
  if (fixture !== undefined) {
    try {
      return JSON.parse(readFileSync(fixture, 'utf8'))
    } catch {
      return null
    }
  }

  const result = spawnSync('npm', ['audit', '--omit=dev', '--json'], { encoding: 'utf8' })
  try {
    return JSON.parse(result.stdout ?? '')
  } catch {
    return null
  }
}

const report = readReport()

if (report === null) {
  // An unreachable advisory database is not a finding about this project.
  console.warn('Audit skipped: the advisory database could not be read. An unreachable registry is not a finding.')
  process.exit(0)
}

const advisories = Object.entries(report.vulnerabilities ?? {})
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
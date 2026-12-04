import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

// REQ-104 (b): the payload is the SUM of the gzip sizes of every .js emitted by one build.
// Decimal bytes, not kB. CSS and HTML are not bounded — they are not the risk; the JS is.
const budget = Number(process.env.BUNDLE_BUDGET ?? 150000)
const dir = process.env.BUNDLE_DIR ?? 'dist/assets'

// A mistyped override used to disable the gate: `total > NaN` is false for every total, so
// the build went green while printing "budget NaN B" (RVW-335).
if (!Number.isFinite(budget) || budget <= 0) {
  console.error(`BUNDLE_BUDGET must be a positive number (got "${process.env.BUNDLE_BUDGET}").`)
  process.exit(1)
}

const names = (await readdir(dir).catch(() => [])).filter((name) => name.endsWith('.js'))

if (names.length === 0) {
  console.error(`No .js files found in ${dir} — did the build run?`)
  process.exit(1)
}

let total = 0
for (const name of names.sort()) {
  const buffer = await readFile(join(dir, name))
  const gzip = gzipSync(buffer, { level: 9 }).length
  total += gzip
  console.log(`  ${name}  ${gzip} B gzip`)
}

console.log(`Bundle: ${total} B gzip (budget ${budget} B)`)

if (total > budget) {
  console.error(`Bundle budget exceeded by ${total - budget} B.`)
  process.exit(1)
}
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Node 25+ ships its own Web Storage: its empty `localStorage` hides jsdom's, so every test that
// touches localStorage fails. Turn Node's off for the tests (Node 20 does not know the option).
const nodeWebStorageOff = process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
  ? ['--no-experimental-webstorage']
  : []

// GSE-One works in `.worktrees/` (one folder per task): their tests are copies, not yours.
const notYourCode = [...configDefaults.exclude, '.worktrees/**', '.gse-sandbox/**']

export default defineConfig({
  plugins: [react()],
  // `npm start` / `npm run preview` serve the built app (dist/) on $PORT (default 3000)
  preview: {
    port: Number(process.env.PORT) || 3000,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: true,
    execArgv: nodeWebStorageOff,
    exclude: notYourCode,
    // REQ-104 (a): a module no test imports must still appear — at 0 % — and a single
    // uncovered line fails the run. Lines are gated; statements, branches and functions are
    // reported (design §9: Home's defensive branches would otherwise block day one).
    // src/main.tsx is exempt in writing: the bootstrap needs a real #root.
    coverage: {
      include: ['src/**/*.{ts,tsx}'],
      exclude: [...notYourCode, 'src/main.tsx'],
      thresholds: { perFile: true, lines: 100 },
    },
  },
})

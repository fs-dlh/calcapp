import '@testing-library/jest-dom'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
  // A test that stubs `crypto` must not leak the stub into the next file.
  vi.unstubAllGlobals()
})
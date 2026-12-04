import '@testing-library/jest-dom'
import { afterEach, vi } from 'vitest'
import { clear } from '../src/pending'

afterEach(() => {
  localStorage.clear()
  // The carrier is a module singleton: without this, one test's unsaved expense leaks into
  // the next and the suite becomes order-dependent (RVW-340, found by REVIEW).
  clear()
  vi.useRealTimers()
  vi.restoreAllMocks()
  // A test that stubs `crypto` must not leak the stub into the next file.
  vi.unstubAllGlobals()
})
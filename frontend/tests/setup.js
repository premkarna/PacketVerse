/** PacketVerse — Frontend Test Setup
 *
 * Configures jsdom environment and global mocks for testing.
 * Run with: npx vitest run --config tests/vitest.config.js
 */
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// ─── Cleanup after each test ────────────────────────────────────
afterEach(() => {
  cleanup();
});

// ─── Mock IntersectionObserver ──────────────────────────────────
global.IntersectionObserver = vi.fn(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// ─── Mock ResizeObserver ────────────────────────────────────────
global.ResizeObserver = vi.fn(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// ─── Mock matchMedia ────────────────────────────────────────────
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// ─── Mock fetch / axios ─────────────────────────────────────────
// vi.mock('axios');

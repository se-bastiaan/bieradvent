// Global Vitest setup for Egelbier Advent
import { beforeEach, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

// Mock canvas-confetti
vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

// Mock window.matchMedia
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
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

  window.scrollTo = vi.fn();
}

// Ensure isolated Pinia store for every test
beforeEach(() => {
  setActivePinia(createPinia());
  vi.clearAllMocks();
});

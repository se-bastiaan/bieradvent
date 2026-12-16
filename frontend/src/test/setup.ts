// Global Vitest setup for Egelbier Advent
import { beforeEach, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { config } from '@vue/test-utils';

// Mock canvas-confetti
vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

// Global RouterLink stub so view/component tests don't repeat inline stubs
config.global.stubs = {
  ...config.global.stubs,
  RouterLink: {
    props: ['to'],
    template: '<a :href="to"><slot /></a>',
  },
};

// Mock browser APIs missing or partial in happy-dom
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

  if (typeof HTMLDialogElement !== 'undefined') {
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    });
  }
}

// Ensure isolated Pinia store for every test
beforeEach(() => {
  setActivePinia(createPinia());
  vi.clearAllMocks();
});

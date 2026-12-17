// All tests run in India Standard Time (UTC+5:30), the primary user's zone.
process.env.TZ = 'Asia/Kolkata';

import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { vi } from 'vitest';
import { afterEach } from 'vitest';
import { useUi } from '@/store/ui';

afterEach(() => {
  cleanup();
  localStorage.clear();
  useUi.setState({ queue: [], onboardingIntro: true, onboardingGuest: false });
});

// jsdom lacks these browser APIs.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;

// jsdom has no canvas 2D context; confetti is purely decorative.
vi.mock('canvas-confetti', () => ({
  default: Object.assign(() => Promise.resolve(), { reset: () => {} }),
}));

// framer-motion's whileInView needs IntersectionObserver.
class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
Object.assign(globalThis, { IntersectionObserver: IO });
window.scrollTo = () => {};

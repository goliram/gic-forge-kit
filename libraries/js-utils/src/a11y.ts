import { isBrowser } from './dom';

const counters = new Map<string, number>();

/**
 * Unique, stable-per-session id for ARIA relationships (`aria-describedby`, `aria-controls`…).
 * @example const hintId = createId('gfk-hint'); // "gfk-hint-1"
 */
export function createId(prefix = 'gfk'): string {
  const next = (counters.get(prefix) ?? 0) + 1;
  counters.set(prefix, next);
  return `${prefix}-${next}`;
}

/** @internal resets id counters; for tests. */
export function resetIds(): void {
  counters.clear();
}

export type Politeness = 'polite' | 'assertive';
const regions: Partial<Record<Politeness, HTMLElement>> = {};

function region(politeness: Politeness): HTMLElement {
  let el = regions[politeness];
  if (!el || !el.isConnected) {
    el = document.createElement('div');
    el.setAttribute('aria-live', politeness);
    el.setAttribute('aria-atomic', 'true');
    el.setAttribute('data-gfk-live-region', politeness);
    Object.assign(el.style, {
      position: 'absolute',
      width: '1px',
      height: '1px',
      margin: '-1px',
      overflow: 'hidden',
      clip: 'rect(0 0 0 0)',
      whiteSpace: 'nowrap',
      border: '0',
    });
    document.body.appendChild(el);
    regions[politeness] = el;
  }
  return el;
}

/**
 * Reads a message to screen-reader users through a hidden live region.
 * @example announce('Saved'); announce('Connection lost', 'assertive');
 */
export function announce(message: string, politeness: Politeness = 'polite'): void {
  if (!isBrowser()) return;
  const el = region(politeness);
  el.textContent = '';
  // A new text node on the next frame makes screen readers re-announce identical messages.
  setTimeout(() => {
    el.textContent = message;
  }, 50);
}

/** `true` when the user asked the OS to reduce motion. */
export function prefersReducedMotion(): boolean {
  return isBrowser() && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

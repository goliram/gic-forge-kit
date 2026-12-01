/** Utilities that touch the DOM. All are SSR-safe: they no-op when there is no `document`. */

/** `true` when running in a browser (not SSR / Node). */
export const isBrowser = (): boolean => typeof window !== 'undefined' && typeof document !== 'undefined';

const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * All keyboard-focusable elements inside `root`, in DOM order.
 * @example getFocusableElements(dialogEl)[0]?.focus();
 */
export function getFocusableElements(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute('inert') && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[inert]'),
  );
}

/**
 * Keeps Tab / Shift+Tab inside `container`. Returns a cleanup function.
 * @example const release = trapFocus(panel); … release();
 */
export function trapFocus(container: HTMLElement): () => void {
  if (!isBrowser()) return () => undefined;
  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== 'Tab') return;
    const items = getFocusableElements(container);
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    const first = items[0]!;
    const last = items[items.length - 1]!;
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !container.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };
  container.addEventListener('keydown', onKeyDown);
  return () => container.removeEventListener('keydown', onKeyDown);
}

/**
 * Calls `handler` when a pointer-down happens outside every element in `targets`.
 * @example const off = onClickOutside([menu, trigger], () => close());
 */
export function onClickOutside(targets: Element | Element[], handler: (event: PointerEvent) => void): () => void {
  if (!isBrowser()) return () => undefined;
  const list = Array.isArray(targets) ? targets : [targets];
  const listener = (event: PointerEvent): void => {
    const path = event.composedPath();
    if (!list.some((el) => path.includes(el))) handler(event);
  };
  document.addEventListener('pointerdown', listener, true);
  return () => document.removeEventListener('pointerdown', listener, true);
}

let scrollLocks = 0;
let previousOverflow = '';
let previousPaddingRight = '';

/**
 * Prevents the page from scrolling (e.g. under a modal). Calls are counted, so nested dialogs work.
 * Returns the matching unlock function.
 */
export function lockScroll(): () => void {
  if (!isBrowser()) return () => undefined;
  if (scrollLocks === 0) {
    const body = document.body;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    previousOverflow = body.style.overflow;
    previousPaddingRight = body.style.paddingRight;
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
  }
  scrollLocks++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks = Math.max(0, scrollLocks - 1);
    if (scrollLocks === 0) {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    }
  };
}

/**
 * Observes size changes of an element. Returns a cleanup function.
 * @example const stop = observeResize(el, (entry) => console.log(entry.contentRect.width));
 */
export function observeResize(element: Element, callback: (entry: ResizeObserverEntry) => void): () => void {
  if (!isBrowser() || typeof ResizeObserver === 'undefined') return () => undefined;
  const observer = new ResizeObserver((entries) => entries.forEach(callback));
  observer.observe(element);
  return () => observer.disconnect();
}

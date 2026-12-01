import { afterEach, describe, expect, it, vi } from 'vitest';
import { announce, createId, prefersReducedMotion, resetIds } from '../src/a11y';
import { getFocusableElements, isBrowser, lockScroll, observeResize, onClickOutside, trapFocus } from '../src/dom';

afterEach(() => {
  document.body.innerHTML = '';
  vi.useRealTimers();
});

describe('dom', () => {
  it('detects the browser', () => expect(isBrowser()).toBe(true));

  it('finds focusable elements and skips disabled / hidden ones', () => {
    document.body.innerHTML = `<div id="r"><button>a</button><button disabled>b</button><a href="#">c</a><input type="hidden"><div tabindex="0">d</div><div tabindex="-1">e</div><button aria-hidden="true">f</button></div>`;
    const els = getFocusableElements(document.getElementById('r')!);
    expect(els.map((e) => e.textContent)).toEqual(['a', 'c', 'd']);
  });

  it('traps focus with Tab and Shift+Tab', () => {
    document.body.innerHTML = `<div id="d"><button id="a">a</button><button id="b">b</button></div>`;
    const d = document.getElementById('d')!;
    const a = document.getElementById('a')!;
    const b = document.getElementById('b')!;
    const release = trapFocus(d);
    b.focus();
    d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(a);
    d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(b);
    d.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true }));
    release();
  });

  it('prevents Tab when nothing is focusable', () => {
    document.body.innerHTML = `<div id="d"></div>`;
    const d = document.getElementById('d')!;
    trapFocus(d);
    const e = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    d.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
  });

  it('reports clicks outside', () => {
    document.body.innerHTML = `<div id="in"></div><div id="out"></div>`;
    const spy = vi.fn();
    const off = onClickOutside(document.getElementById('in')!, spy);
    document.getElementById('in')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    expect(spy).not.toHaveBeenCalled();
    document.getElementById('out')!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    expect(spy).toHaveBeenCalledTimes(1);
    off();
  });

  it('counts scroll locks', () => {
    const u1 = lockScroll();
    const u2 = lockScroll();
    expect(document.body.style.overflow).toBe('hidden');
    u1();
    u1();
    expect(document.body.style.overflow).toBe('hidden');
    u2();
    expect(document.body.style.overflow).toBe('');
  });

  it('observes resize and disconnects', () => {
    const stop = observeResize(document.body, () => undefined);
    expect(typeof stop).toBe('function');
    stop();
  });
});

describe('a11y', () => {
  it('creates sequential ids per prefix', () => {
    resetIds();
    expect(createId('x')).toBe('x-1');
    expect(createId('x')).toBe('x-2');
    expect(createId()).toBe('gfk-1');
  });

  it('announces through a live region', () => {
    vi.useFakeTimers();
    announce('Saved');
    vi.advanceTimersByTime(60);
    const region = document.querySelector('[data-gfk-live-region="polite"]')!;
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.textContent).toBe('Saved');
    announce('Error', 'assertive');
    vi.advanceTimersByTime(60);
    expect(document.querySelector('[data-gfk-live-region="assertive"]')!.textContent).toBe('Error');
  });

  it('reads reduced motion preference', () => {
    expect(typeof prefersReducedMotion()).toBe('boolean');
  });
});

import { describe, expect, it, vi } from 'vitest';
import { Keys, createRovingTabindex, createTypeahead, isActivationKey } from '../src/keyboard';

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));

describe('keyboard', () => {
  it('knows activation keys', () => {
    expect(isActivationKey({ key: Keys.Enter })).toBe(true);
    expect(isActivationKey({ key: ' ' })).toBe(true);
    expect(isActivationKey({ key: 'a' })).toBe(false);
  });

  it('moves focus with arrows, Home, End and wraps', () => {
    document.body.innerHTML = `<div id="l"><button>a</button><button disabled>x</button><button>b</button><button>c</button></div>`;
    const list = document.getElementById('l')!;
    const onActivate = vi.fn();
    const stop = createRovingTabindex(list, { selector: 'button', onActivate });
    const [a, , b, c] = Array.from(list.querySelectorAll('button'));
    expect(a!.tabIndex).toBe(0);
    expect(b!.tabIndex).toBe(-1);
    a!.focus();
    key(a!, 'ArrowRight');
    expect(document.activeElement).toBe(b);
    key(b!, 'End');
    expect(document.activeElement).toBe(c);
    key(c!, 'ArrowRight');
    expect(document.activeElement).toBe(a);
    key(a!, 'ArrowLeft');
    expect(document.activeElement).toBe(c);
    key(c!, 'Home');
    expect(document.activeElement).toBe(a);
    key(a!, 'ArrowDown');
    expect(document.activeElement).toBe(a);
    expect(onActivate).toHaveBeenCalled();
    b!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(b!.tabIndex).toBe(0);
    stop();
  });

  it('supports vertical without loop', () => {
    document.body.innerHTML = `<ul id="l"><li tabindex="0">a</li><li>b</li></ul>`;
    const list = document.getElementById('l')!;
    createRovingTabindex(list, { selector: 'li', orientation: 'vertical', loop: false });
    const [a, b] = Array.from(list.querySelectorAll('li'));
    a!.focus();
    key(a!, 'ArrowUp');
    expect(document.activeElement).toBe(a);
    key(a!, 'ArrowDown');
    expect(document.activeElement).toBe(b);
    key(b!, 'ArrowDown');
    expect(document.activeElement).toBe(b);
  });

  it('typeahead finds labels', () => {
    vi.useFakeTimers();
    const find = createTypeahead(300);
    const labels = ['Apple', 'Banana', 'Blueberry', 'Cherry'];
    expect(find('b', labels)).toBe(1);
    expect(find('l', labels)).toBe(2);
    vi.advanceTimersByTime(400);
    expect(find('c', labels, 2)).toBe(3);
    expect(find('z', labels)).toBe(-1);
    vi.useRealTimers();
  });
});

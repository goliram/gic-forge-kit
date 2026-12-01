/** Key values (`KeyboardEvent.key`) used by components. */
export const Keys = {
  Enter: 'Enter',
  Space: ' ',
  Escape: 'Escape',
  Tab: 'Tab',
  ArrowUp: 'ArrowUp',
  ArrowDown: 'ArrowDown',
  ArrowLeft: 'ArrowLeft',
  ArrowRight: 'ArrowRight',
  Home: 'Home',
  End: 'End',
  PageUp: 'PageUp',
  PageDown: 'PageDown',
  Backspace: 'Backspace',
  Delete: 'Delete',
} as const;

/** `true` for Enter and Space – the keys that activate buttons. */
export const isActivationKey = (event: Pick<KeyboardEvent, 'key'>): boolean =>
  event.key === Keys.Enter || event.key === Keys.Space;

export interface RovingTabindexOptions {
  /** CSS selector for the items inside the container. */
  selector: string;
  /** Arrow keys to use. Default `horizontal`. */
  orientation?: 'horizontal' | 'vertical' | 'both';
  /** Wrap from last to first. Default `true`. */
  loop?: boolean;
  /** Called when an item becomes active through the keyboard. */
  onActivate?: (item: HTMLElement, index: number) => void;
}

/**
 * Roving tabindex (WAI-ARIA APG): only one item is in the tab order; arrow keys move between items.
 * Returns a cleanup function.
 * @example const stop = createRovingTabindex(tablist, { selector: '[role=tab]' });
 */
export function createRovingTabindex(container: HTMLElement, options: RovingTabindexOptions): () => void {
  const { selector, orientation = 'horizontal', loop = true, onActivate } = options;
  const items = (): HTMLElement[] =>
    Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
      (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true',
    );

  const sync = (active?: HTMLElement): void => {
    const list = items();
    const current = active ?? list.find((el) => el.tabIndex === 0) ?? list.find((el) => el.getAttribute('aria-selected') === 'true') ?? list[0];
    list.forEach((el) => (el.tabIndex = el === current ? 0 : -1));
  };

  const prev = orientation === 'vertical' ? [Keys.ArrowUp] : orientation === 'horizontal' ? [Keys.ArrowLeft] : [Keys.ArrowLeft, Keys.ArrowUp];
  const next = orientation === 'vertical' ? [Keys.ArrowDown] : orientation === 'horizontal' ? [Keys.ArrowRight] : [Keys.ArrowRight, Keys.ArrowDown];

  const onKeyDown = (event: KeyboardEvent): void => {
    const list = items();
    const index = list.indexOf(event.target as HTMLElement);
    if (index < 0) return;
    let target = -1;
    if ((prev as string[]).includes(event.key)) target = index === 0 ? (loop ? list.length - 1 : 0) : index - 1;
    else if ((next as string[]).includes(event.key)) target = index === list.length - 1 ? (loop ? 0 : index) : index + 1;
    else if (event.key === Keys.Home) target = 0;
    else if (event.key === Keys.End) target = list.length - 1;
    if (target < 0) return;
    event.preventDefault();
    const el = list[target]!;
    sync(el);
    el.focus();
    onActivate?.(el, target);
  };

  const onFocusIn = (event: FocusEvent): void => {
    if (items().includes(event.target as HTMLElement)) sync(event.target as HTMLElement);
  };

  sync();
  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('focusin', onFocusIn);
  return () => {
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('focusin', onFocusIn);
  };
}

/**
 * Typeahead: collects typed characters for a short time and returns the first matching index.
 * @example const find = createTypeahead(); find('b', labels) // index of first label starting with "b"
 */
export function createTypeahead(timeout = 500): (char: string, labels: string[], from?: number) => number {
  let buffer = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (char, labels, from = 0) => {
    clearTimeout(timer);
    buffer += char.toLowerCase();
    timer = setTimeout(() => (buffer = ''), timeout);
    const ordered = [...labels.slice(from), ...labels.slice(0, from)].map((l, i) => [l.toLowerCase(), (i + from) % labels.length] as const);
    return ordered.find(([label]) => label.startsWith(buffer))?.[1] ?? -1;
  };
}

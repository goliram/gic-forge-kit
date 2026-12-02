import { DestroyRef, Injectable, Signal, inject, signal } from '@angular/core';
import { isBrowser } from '@gic-forge-kit/js-utils/dom';
import { GFK_CONFIG } from './config';

/** Reactive media queries. `isMobile` follows the configured mobile breakpoint. */
@Injectable({ providedIn: 'root' })
export class GfkBreakpoints {
  private readonly destroyRef = inject(DestroyRef);
  private readonly cache = new Map<string, Signal<boolean>>();

  /** `true` when the viewport is narrower than `GfkConfig.mobileBreakpoint`. */
  readonly isMobile = this.below(inject(GFK_CONFIG).mobileBreakpoint);

  /** Signal that is `true` while the viewport is narrower than `px`. */
  below(px: number): Signal<boolean> {
    return this.matches(`(max-width: ${px - 0.02}px)`);
  }

  /** Signal for any media query. */
  matches(query: string): Signal<boolean> {
    let s = this.cache.get(query);
    if (s) return s;
    const mq = isBrowser() && typeof window.matchMedia === 'function' ? window.matchMedia(query) : null;
    // Initial value at creation: this may run inside a computed(), where writes are not allowed.
    const state = signal(mq?.matches ?? false);
    if (mq) {
      const listener = (e: MediaQueryListEvent): void => state.set(e.matches);
      mq.addEventListener('change', listener);
      this.destroyRef.onDestroy(() => mq.removeEventListener('change', listener));
    }
    s = state.asReadonly();
    this.cache.set(query, s);
    return s;
  }
}

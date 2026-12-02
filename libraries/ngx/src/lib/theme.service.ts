import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import {
  getStoredTheme,
  resolveTheme,
  setDensity as applyDensity,
  setTheme as applyTheme,
  watchSystemTheme,
} from '@gic-forge-kit/js-utils/theme';
import { storage } from '@gic-forge-kit/js-utils/storage';
import { GFK_CONFIG } from './config';
import type { GfkDensity, GfkTheme } from './types';

/** Current theme and density as signals. Light is the default; dark only when the user picks it. */
@Injectable({ providedIn: 'root' })
export class GfkThemeService {
  private readonly config = inject(GFK_CONFIG);
  private readonly system = signal<'light' | 'dark'>('light');
  private initialised = false;

  /** The chosen theme (`light`, `dark`, `system` or a brand theme name). */
  readonly theme = signal<GfkTheme>(this.config.theme);
  /** `light` or `dark` after resolving `system`. */
  readonly resolvedTheme = computed(() => {
    const t = this.theme();
    return t === 'system' ? this.system() : t;
  });
  readonly isDark = computed(() => this.resolvedTheme() === 'dark');
  readonly density = signal<GfkDensity>(this.config.density);

  constructor() {
    const stop = watchSystemTheme((scheme) => this.system.set(scheme));
    inject(DestroyRef).onDestroy(stop);
  }

  /** Applies the stored (or configured) theme. Called by `provideGfk()`. */
  init(): void {
    if (this.initialised) return;
    this.initialised = true;
    const stored = this.config.persistTheme ? getStoredTheme() : null;
    this.system.set(resolveTheme('system') === 'dark' ? 'dark' : 'light');
    this.setTheme(stored ?? this.config.theme, false);
    const density = this.config.persistTheme ? storage.get<GfkDensity | null>('density', null) : null;
    this.setDensity(density ?? this.config.density, false);
  }

  setTheme(theme: GfkTheme, persist = this.config.persistTheme): void {
    this.theme.set(theme);
    applyTheme(theme, { persist });
  }

  toggleTheme(): void {
    this.setTheme(this.isDark() ? 'light' : 'dark');
  }

  setDensity(density: GfkDensity, persist = this.config.persistTheme): void {
    this.density.set(density);
    applyDensity(density, { persist: false });
    if (persist) storage.set('density', density);
  }
}

import {
  EnvironmentProviders,
  InjectionToken,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { setDefaultLocale } from '@gic-forge-kit/js-utils/format';
import { GfkThemeService } from './theme.service';
import type { GfkDensity, GfkTheme } from './types';

export interface GfkConfig {
  /** Initial theme when the user has not chosen one. Default `light`; dark only by user choice. */
  theme: GfkTheme;
  /** Remember the user's theme / density choice in localStorage. Default `true`. */
  persistTheme: boolean;
  density: GfkDensity;
  /** Locale for number/date formatting helpers. Default: browser locale. */
  locale?: string;
  /** Below this width (px) components switch to their mobile layout (tables → cards). Default 768. */
  mobileBreakpoint: number;
}

export const GFK_DEFAULT_CONFIG: GfkConfig = {
  theme: 'light',
  persistTheme: true,
  density: 'comfortable',
  mobileBreakpoint: 768,
};

export const GFK_CONFIG = new InjectionToken<GfkConfig>('GFK_CONFIG', {
  providedIn: 'root',
  factory: () => GFK_DEFAULT_CONFIG,
});

/**
 * Sets up GIC Forge Kit for an application.
 * @example providers: [provideGfk({ theme: 'light' }), provideGfkIcons(withMaterialSymbols())]
 */
export function provideGfk(config: Partial<GfkConfig> = {}): EnvironmentProviders {
  const merged: GfkConfig = { ...GFK_DEFAULT_CONFIG, ...config };
  return makeEnvironmentProviders([
    { provide: GFK_CONFIG, useValue: merged },
    provideAppInitializer(() => {
      if (merged.locale) setDefaultLocale(merged.locale);
      inject(GfkThemeService).init();
    }),
  ]);
}

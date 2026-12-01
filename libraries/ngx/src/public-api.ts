/*
 * @gic-forge-kit/ngx – core entry point: setup, theme, breakpoints, icons and shared types.
 * Components live in secondary entry points, e.g. `@gic-forge-kit/ngx/button`.
 */
export * from './lib/types';
export * from './lib/config';
export * from './lib/theme.service';
export * from './lib/breakpoint.service';
export * from './lib/icon-sets';
export * from './lib/icon-registry';
export * from './lib/icon';
export { GFK_BUILTIN_ICONS } from './lib/builtin-icons';
export const GFK_VERSION = '0.1.0';

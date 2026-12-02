/** Colour roles. Same names as the CSS modifiers (`gfk-btn--primary`) and tokens (`--gfk-color-primary`). */
export type GfkIntent = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'accent' | 'highlight';
export type GfkSize = 'sm' | 'md' | 'lg';
export type GfkButtonVariant = 'solid' | 'outline' | 'soft' | 'ghost' | 'link';
export type GfkTheme = 'light' | 'dark' | 'system' | (string & {});
export type GfkDensity = 'comfortable' | 'compact';

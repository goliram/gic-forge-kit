import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  InjectionToken,
  Provider,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import type { GfkButtonVariant, GfkIntent, GfkSize } from '@gic-forge-kit/ngx';
import { GfkSpinner } from '@gic-forge-kit/ngx/spinner';

export interface GfkButtonDefaults {
  variant: GfkButtonVariant;
  intent: GfkIntent;
  size: GfkSize;
  pill: boolean;
}

const BUTTON_DEFAULTS: GfkButtonDefaults = { variant: 'solid', intent: 'primary', size: 'md', pill: false };

export const GFK_BUTTON_DEFAULTS = new InjectionToken<GfkButtonDefaults>('GFK_BUTTON_DEFAULTS', {
  providedIn: 'root',
  factory: () => BUTTON_DEFAULTS,
});

/** Change button defaults for a part of the app. @example providers: [provideGfkButtonDefaults({ size: 'sm' })] */
export function provideGfkButtonDefaults(defaults: Partial<GfkButtonDefaults>): Provider {
  return {
    provide: GFK_BUTTON_DEFAULTS,
    useFactory: () => ({ ...(inject(GFK_BUTTON_DEFAULTS, { skipSelf: true, optional: true }) ?? BUTTON_DEFAULTS), ...defaults }),
  };
}

/**
 * Button on a native `<button>` or `<a>`, so native semantics, forms and keyboard support come for free.
 * Rules: one `solid primary` per view; destructive actions use `intent="danger"` with an explicit verb.
 * @example <button gfkButton intent="primary" [loading]="saving()">Save</button>
 */
@Component({
  selector: 'button[gfkButton], a[gfkButton]',
  exportAs: 'gfkButton',
  imports: [GfkSpinner],
  template: `
    @if (loading()) {
      <gfk-spinner class="gfk-btn__spinner" size="sm" />
    }
    <ng-content select="[gfkIconStart], gfk-icon:not([gfkIconEnd])" />
    @if (!iconOnly()) {
      <span class="gfk-btn__label"><ng-content /></span>
    }
    <ng-content select="[gfkIconEnd]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.tabindex]': 'disabled() && isLink ? -1 : null',
  },
})
export class GfkButton {
  private readonly defaults = inject(GFK_BUTTON_DEFAULTS);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly isLink = this.host.tagName === 'A';

  readonly variant = input<GfkButtonVariant>(this.defaults.variant);
  readonly intent = input<GfkIntent>(this.defaults.intent);
  readonly size = input<GfkSize>(this.defaults.size);
  readonly pill = input(this.defaults.pill, { transform: booleanAttribute });
  readonly block = input(false, { transform: booleanAttribute });
  /** Square icon-only button. Requires an `aria-label`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });
  /** Shows a spinner, keeps the width, ignores clicks. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Uses `aria-disabled` so the button stays focusable (e.g. for a tooltip explaining why). */
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly inactive = computed(() => this.disabled() || this.loading());
  protected readonly classes = computed(() =>
    [
      'gfk-btn',
      `gfk-btn--${this.variant()}`,
      `gfk-btn--${this.intent()}`,
      `gfk-btn--${this.size()}`,
      this.pill() ? 'gfk-btn--pill' : '',
      this.block() ? 'gfk-btn--block' : '',
      this.iconOnly() ? 'gfk-btn--icon-only' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );

  constructor() {
    // Capture phase on the host runs before any (click) handler the page attached, so loading/disabled really blocks.
    const guard = (event: Event): void => {
      if (this.inactive()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    this.host.addEventListener('click', guard, true);
    inject(DestroyRef).onDestroy(() => this.host.removeEventListener('click', guard, true));
  }
}

/** Groups related buttons into one segmented control. */
@Directive({
  selector: '[gfkButtonGroup]',
  host: { class: 'gfk-btn-group', role: 'group' },
})
export class GfkButtonGroup {}

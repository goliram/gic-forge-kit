import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, input, output } from '@angular/core';
import { GfkIcon, type GfkIntent } from '@gic-forge-kit/ngx';

const ICONS: Partial<Record<GfkIntent, string>> = { success: 'gfk:success', warning: 'gfk:warning', danger: 'gfk:error', info: 'gfk:info' };

/**
 * Inline message. Errors and warnings use `role="alert"` so they are announced.
 * Colour is never the only signal: every intent has its own icon.
 * @example <gfk-alert intent="danger" title="Payment failed">Card was declined.</gfk-alert>
 */
@Component({
  selector: 'gfk-alert',
  imports: [GfkIcon],
  template: `
    <gfk-icon [name]="iconName()" />
    <div class="gfk-alert__content">
      @if (title()) {
        <div class="gfk-alert__title">{{ title() }}</div>
      }
      <div><ng-content /></div>
      <div class="gfk-alert__actions"><ng-content select="[gfkAlertActions]" /></div>
    </div>
    @if (dismissible()) {
      <button type="button" class="gfk-btn gfk-btn--ghost gfk-btn--neutral gfk-btn--sm gfk-btn--icon-only gfk-alert__close" [attr.aria-label]="dismissLabel()" (click)="dismissed.emit()">
        <gfk-icon name="gfk:close" size="sm" />
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': '"gfk-alert gfk-alert--" + intent() + (banner() ? " gfk-alert--banner" : "")',
    '[attr.role]': 'intent() === "danger" || intent() === "warning" ? "alert" : "status"',
  },
})
export class GfkAlert {
  readonly intent = input<GfkIntent>('info');
  readonly title = input<string>();
  readonly icon = input<string>();
  readonly banner = input(false, { transform: booleanAttribute });
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismissLabel = input('Dismiss');
  readonly dismissed = output<void>();
  protected readonly iconName = computed(() => this.icon() ?? ICONS[this.intent()] ?? 'gfk:info');
}

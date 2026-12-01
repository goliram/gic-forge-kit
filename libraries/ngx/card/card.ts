import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, booleanAttribute, input } from '@angular/core';

/**
 * Surface for grouped content.
 * @example
 * <gfk-card>
 *   <gfk-card-header title="Orders" subtitle="Last 30 days" />
 *   <gfk-card-body>…</gfk-card-body>
 *   <gfk-card-footer><button gfkButton>Open</button></gfk-card-footer>
 * </gfk-card>
 */
@Component({
  selector: 'gfk-card',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'gfk-card',
    '[class.gfk-card--elevated]': 'variant() === "elevated"',
    '[class.gfk-card--flat]': 'variant() === "flat"',
    '[class.gfk-card--interactive]': 'interactive()',
  },
})
export class GfkCard {
  readonly variant = input<'outlined' | 'elevated' | 'flat'>('outlined');
  readonly interactive = input(false, { transform: booleanAttribute });
}

@Component({
  selector: 'gfk-card-header',
  template: `
    <div>
      @if (title()) {
        <h3 class="gfk-card__title">{{ title() }}</h3>
      }
      @if (subtitle()) {
        <p class="gfk-card__subtitle">{{ subtitle() }}</p>
      }
      <ng-content />
    </div>
    <ng-content select="[gfkCardActions]" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-card__header' },
})
export class GfkCardHeader {
  readonly title = input<string>();
  readonly subtitle = input<string>();
}

@Directive({ selector: 'gfk-card-body, [gfkCardBody]', host: { class: 'gfk-card__body' } })
export class GfkCardBody {}

@Directive({ selector: 'gfk-card-footer, [gfkCardFooter]', host: { class: 'gfk-card__footer' } })
export class GfkCardFooter {}

@Directive({ selector: 'gfk-divider, hr[gfkDivider]', host: { class: 'gfk-divider', role: 'separator', '[class.gfk-divider--vertical]': 'vertical()', '[attr.aria-orientation]': 'vertical() ? "vertical" : null' } })
export class GfkDivider {
  readonly vertical = input(false, { transform: booleanAttribute });
}

export const GFK_CARD = [GfkCard, GfkCardHeader, GfkCardBody, GfkCardFooter] as const;

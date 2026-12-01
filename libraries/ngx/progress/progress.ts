import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, numberAttribute } from '@angular/core';
import type { GfkIntent } from '@gic-forge-kit/ngx';

/** Progress bar. Leave `value` undefined for an indeterminate bar. */
@Component({
  selector: 'gfk-progress',
  template: '<div class="gfk-progress__bar"></div>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'progressbar',
    '[class]': '"gfk-progress gfk-progress--" + intent() + (indeterminate() ? " gfk-progress--indeterminate" : "")',
    '[style.--gfk-progress]': 'percent() + "%"',
    '[attr.aria-valuemin]': '0',
    '[attr.aria-valuemax]': 'max()',
    '[attr.aria-valuenow]': 'indeterminate() ? null : value()',
    '[attr.aria-label]': 'label()',
  },
})
export class GfkProgress {
  readonly value = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null ? undefined : numberAttribute(v)) });
  readonly max = input(100, { transform: numberAttribute });
  readonly intent = input<GfkIntent>('primary');
  readonly label = input('Progress');
  protected readonly indeterminate = computed(() => this.value() === undefined);
  protected readonly percent = computed(() => Math.min(100, Math.max(0, ((this.value() ?? 0) / this.max()) * 100)));
}

/** Placeholder shape while content loads. */
@Component({
  selector: 'gfk-skeleton',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'gfk-skeleton',
    'aria-hidden': 'true',
    '[class.gfk-skeleton--circle]': 'shape() === "circle"',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
})
export class GfkSkeleton {
  readonly width = input('100%');
  readonly height = input('1em');
  readonly shape = input<'rect' | 'circle'>('rect');
}

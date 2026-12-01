import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, input, output } from '@angular/core';
import { GfkIcon, type GfkIntent } from '@gic-forge-kit/ngx';

/** Small status label. @example <gfk-badge intent="success" dot>Active</gfk-badge> */
@Component({
  selector: 'gfk-badge',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': 'classes()' },
})
export class GfkBadge {
  readonly intent = input<GfkIntent>('neutral');
  readonly variant = input<'soft' | 'solid' | 'outline'>('soft');
  readonly dot = input(false, { transform: booleanAttribute });
  protected readonly classes = computed(
    () => `gfk-badge gfk-badge--${this.intent()} gfk-badge--${this.variant()}${this.dot() ? ' gfk-badge--dot' : ''}`,
  );
}

/** Tag / chip, optionally removable. @example <gfk-tag removable (removed)="drop(t)">{{ t }}</gfk-tag> */
@Component({
  selector: 'gfk-tag',
  imports: [GfkIcon],
  template: `
    <ng-content />
    @if (removable()) {
      <button type="button" class="gfk-tag__remove" [attr.aria-label]="removeLabel()" (click)="removed.emit()">
        <gfk-icon name="gfk:close" />
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': '"gfk-tag gfk-tag--" + intent()' },
})
export class GfkTag {
  readonly intent = input<GfkIntent>('neutral');
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removeLabel = input('Remove');
  readonly removed = output<void>();
}

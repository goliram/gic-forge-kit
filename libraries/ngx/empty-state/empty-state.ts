import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { GfkIcon } from '@gic-forge-kit/ngx';

/** Shown when a list, table or page has no content yet. Put actions in `[gfkEmptyActions]`. */
@Component({
  selector: 'gfk-empty-state',
  imports: [GfkIcon],
  template: `
    <gfk-icon [name]="icon()" />
    <div class="gfk-empty-state__title">{{ title() }}</div>
    @if (description()) {
      <p>{{ description() }}</p>
    }
    <ng-content />
    <div class="gfk-empty-state__actions"><ng-content select="[gfkEmptyActions]" /></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-empty-state' },
})
export class GfkEmptyState {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly icon = input('gfk:inbox');
}

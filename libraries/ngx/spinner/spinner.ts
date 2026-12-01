import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/** Loading indicator. Give it a `label` when it is the only sign of loading. */
@Component({
  selector: 'gfk-spinner',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'gfk-spinner',
    '[class.gfk-spinner--sm]': 'size() === "sm"',
    '[class.gfk-spinner--lg]': 'size() === "lg"',
    '[attr.role]': 'label() ? "status" : null',
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
  },
})
export class GfkSpinner {
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly label = input<string | undefined>(undefined);
}

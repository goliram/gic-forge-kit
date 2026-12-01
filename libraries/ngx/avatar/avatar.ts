import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, computed, input, signal } from '@angular/core';
import { initials } from '@gic-forge-kit/js-utils/string';

/** User avatar: image, or initials when there is no image (or it fails to load). */
@Component({
  selector: 'gfk-avatar',
  template: `
    @if (src() && !failed()) {
      <img [src]="src()" [alt]="name()" (error)="failed.set(true)" />
    } @else {
      <span aria-hidden="true">{{ text() }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': '"gfk-avatar gfk-avatar--" + size() + (shape() === "square" ? " gfk-avatar--square" : "")',
    '[attr.role]': '"img"',
    '[attr.aria-label]': 'name()',
  },
})
export class GfkAvatar {
  readonly name = input.required<string>();
  readonly src = input<string | undefined>(undefined);
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly shape = input<'circle' | 'square'>('circle');
  protected readonly failed = signal(false);
  protected readonly text = computed(() => initials(this.name()));
}

@Directive({ selector: '[gfkAvatarGroup]', host: { class: 'gfk-avatar-group' } })
export class GfkAvatarGroup {}

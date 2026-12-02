import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, effect, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { GfkIconRegistry } from './icon-registry';

export type GfkIconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Inline SVG icon that takes the current text colour.
 * Decorative by default (`aria-hidden`); pass `label` when the icon carries meaning on its own.
 * @example <gfk-icon name="search" /> <gfk-icon name="clarity:user" label="Profile" />
 */
@Component({
  selector: 'gfk-icon',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'gfk-icon',
    '[class]': '"gfk-icon--" + size()',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
    '[attr.data-icon]': 'name()',
    '[innerHTML]': 'svg()',
  },
})
export class GfkIcon {
  private readonly registry = inject(GfkIconRegistry);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly markup = signal<string | null>(null);

  readonly name = input.required<string>();
  readonly size = input<GfkIconSize>('md');
  readonly label = input<string | undefined>(undefined);

  // Markup has been sanitised by GfkIconRegistry (sanitizeSvg) before it reaches here.
  protected readonly svg = computed<SafeHtml>(() => this.sanitizer.bypassSecurityTrustHtml(this.markup() ?? ''));

  constructor() {
    effect((onCleanup) => {
      const name = this.name();
      let active = true;
      onCleanup(() => (active = false));
      this.registry.get(name).then((m) => active && this.markup.set(m));
    });
  }
}

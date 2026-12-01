import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChildren,
  effect,
  input,
  model,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { GfkIcon } from '@gic-forge-kit/ngx';

/** One tab. Its content is rendered lazily the first time it is selected. */
@Component({
  selector: 'gfk-tab',
  template: '<ng-template #content><ng-content /></ng-template>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GfkTab {
  readonly label = input.required<string>();
  /** Unique value; defaults to the label. */
  readonly value = input<string>();
  readonly icon = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly content = viewChild.required<TemplateRef<unknown>>('content');
  readonly key = computed(() => this.value() ?? this.label());
}

/**
 * Tabs built on @angular/aria (keyboard: arrows, Home/End; WAI-ARIA tabs pattern).
 * `variant="segmented"` gives an Apple-style segmented control.
 * @example
 * <gfk-tabs [(selected)]="tab">
 *   <gfk-tab label="Overview">…</gfk-tab>
 *   <gfk-tab label="History">…</gfk-tab>
 * </gfk-tabs>
 */
@Component({
  selector: 'gfk-tabs',
  imports: [Tabs, TabList, Tab, TabPanel, TabContent, NgTemplateOutlet, GfkIcon],
  template: `
    <div ngTabs>
      <div ngTabList class="gfk-tabs__list" [(selectedTab)]="selectedValue" [attr.aria-label]="label()">
        @for (tab of tabs(); track tab.key()) {
          <button type="button" ngTab class="gfk-tabs__tab" [value]="tab.key()" [disabled]="tab.disabled()">
            @if (tab.icon(); as icon) {
              <gfk-icon [name]="icon" size="sm" />
            }
            {{ tab.label() }}
          </button>
        }
      </div>
      @for (tab of tabs(); track tab.key()) {
        <div ngTabPanel class="gfk-tabs__panel" [value]="tab.key()" [hidden]="tab.key() !== selectedValue()">
          <ng-template ngTabContent><ng-container [ngTemplateOutlet]="tab.content()" /></ng-template>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { '[class]': '"gfk-tabs" + (variant() === "segmented" ? " gfk-tabs--segmented" : "")' },
})
export class GfkTabs {
  readonly variant = input<'line' | 'segmented'>('line');
  readonly label = input<string>();
  /** Value (or label) of the selected tab. */
  readonly selected = model<string | undefined>(undefined);
  protected readonly tabs = contentChildren(GfkTab);
  protected readonly selectedValue = model<string | undefined>(undefined);

  constructor() {
    effect(() => {
      const wanted = this.selected() ?? this.tabs().find((t) => !t.disabled())?.key();
      if (wanted !== this.selectedValue()) this.selectedValue.set(wanted);
    });
    effect(() => {
      const v = this.selectedValue();
      if (v !== undefined && v !== this.selected()) this.selected.set(v);
    });
  }
}

export const GFK_TABS = [GfkTabs, GfkTab] as const;

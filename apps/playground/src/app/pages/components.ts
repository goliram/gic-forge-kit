import { Component, inject } from '@angular/core';
import { GfkIcon, GfkThemeService } from '@gic-forge-kit/ngx';
import { GfkAlert } from '@gic-forge-kit/ngx/alert';
import { GfkAvatar, GfkAvatarGroup } from '@gic-forge-kit/ngx/avatar';
import { GfkBadge, GfkTag } from '@gic-forge-kit/ngx/badge';
import { GfkButton, GfkButtonGroup } from '@gic-forge-kit/ngx/button';
import { GFK_CARD } from '@gic-forge-kit/ngx/card';
import { GfkDialogService } from '@gic-forge-kit/ngx/dialog';
import { GfkEmptyState } from '@gic-forge-kit/ngx/empty-state';
import { GfkPageHeader } from '@gic-forge-kit/ngx/layout';
import { GfkProgress, GfkSkeleton } from '@gic-forge-kit/ngx/progress';
import { GfkSpinner } from '@gic-forge-kit/ngx/spinner';
import { GFK_TABS } from '@gic-forge-kit/ngx/tabs';
import { GfkToastService } from '@gic-forge-kit/ngx/toast';
import { GfkTooltip } from '@gic-forge-kit/ngx/tooltip';

@Component({
  selector: 'app-components',
  imports: [GfkButton, GfkButtonGroup, GfkIcon, GfkBadge, GfkTag, GfkAvatar, GfkAvatarGroup, GFK_CARD, GfkAlert, GFK_TABS, GfkTooltip, GfkSpinner, GfkProgress, GfkSkeleton, GfkEmptyState, GfkPageHeader],
  template: `
    <gfk-page-header title="Components" subtitle="Everything in one place – try light/dark and resize the window" />
    <gfk-tabs label="Component groups">
      <gfk-tab label="Buttons" icon="touch_app">
        @for (v of variants; track v) {
          <div class="gfk-flex gfk-flex-wrap gfk-gap-2 gfk-mb-3 gfk-items-center">
            <span class="gfk-text-muted gfk-text-sm" style="width: 64px">{{ v }}</span>
            @for (i of intents; track i) {
              <button gfkButton [variant]="v" [intent]="i">{{ i }}</button>
            }
          </div>
        }
        <div class="gfk-flex gfk-flex-wrap gfk-gap-2 gfk-items-center gfk-mt-4">
          <button gfkButton size="sm">Small</button>
          <button gfkButton>Medium</button>
          <button gfkButton size="lg">Large</button>
          <button gfkButton pill>Pill</button>
          <button gfkButton loading>Saving</button>
          <button gfkButton disabled gfkTooltip="You need approval first">Disabled</button>
          <button gfkButton variant="ghost" intent="neutral" iconOnly aria-label="Settings" gfkTooltip="Settings"><gfk-icon name="settings" /></button>
          <div gfkButtonGroup aria-label="View">
            <button gfkButton variant="outline" intent="neutral" aria-pressed="true">Day</button>
            <button gfkButton variant="outline" intent="neutral">Week</button>
            <button gfkButton variant="outline" intent="neutral">Month</button>
          </div>
        </div>
      </gfk-tab>
      <gfk-tab label="Feedback" icon="notifications">
        <div class="gfk-flex gfk-flex-col gfk-gap-3">
          <gfk-alert intent="success" title="Saved">Your changes are live.</gfk-alert>
          <gfk-alert intent="warning" title="Almost full">You have used 90% of your quota.</gfk-alert>
          <gfk-alert intent="danger" title="Payment failed" dismissible>The card was declined.</gfk-alert>
          <div class="gfk-flex gfk-gap-2 gfk-flex-wrap">
            <button gfkButton variant="soft" (click)="toast.success('Saved successfully')">Success toast</button>
            <button gfkButton variant="soft" intent="danger" (click)="toast.error('Something went wrong', 'Error')">Error toast</button>
            <button gfkButton variant="outline" (click)="confirm()">Confirm dialog</button>
          </div>
          <div class="gfk-flex gfk-gap-4 gfk-items-center"><gfk-spinner label="Loading" /><gfk-progress style="max-width: 320px" /></div>
          <div class="gfk-flex gfk-gap-3 gfk-items-center" style="max-width: 360px">
            <gfk-skeleton shape="circle" width="40px" height="40px" />
            <div class="gfk-flex-1 gfk-flex gfk-flex-col gfk-gap-2"><gfk-skeleton width="60%" /><gfk-skeleton /></div>
          </div>
        </div>
      </gfk-tab>
      <gfk-tab label="Display" icon="badge">
        <div class="gfk-flex gfk-gap-2 gfk-flex-wrap gfk-mb-4">
          @for (i of intents; track i) {
            <gfk-badge [intent]="i" dot>{{ i }}</gfk-badge>
          }
        </div>
        <div class="gfk-flex gfk-gap-2 gfk-flex-wrap gfk-mb-4">
          <gfk-tag removable>Singapore</gfk-tag>
          <gfk-tag intent="primary" removable>Open</gfk-tag>
          <gfk-tag intent="accent">Brand</gfk-tag>
        </div>
        <div gfkAvatarGroup class="gfk-mb-4">
          <gfk-avatar name="Ada Lovelace" />
          <gfk-avatar name="Grace Hopper" />
          <gfk-avatar name="Alan Turing" />
        </div>
        <gfk-card variant="flat" class="gfk-border">
          <gfk-empty-state title="No reports yet" description="Reports you create will appear here.">
            <button gfkButton gfkEmptyActions>Create report</button>
          </gfk-empty-state>
        </gfk-card>
      </gfk-tab>
      <gfk-tab label="Theme" icon="palette">
        <div class="gfk-flex gfk-gap-2 gfk-flex-wrap">
          <button gfkButton variant="outline" (click)="theme.setTheme('light')">Light</button>
          <button gfkButton variant="outline" (click)="theme.setTheme('dark')">Dark</button>
          <button gfkButton variant="outline" (click)="theme.setDensity(theme.density() === 'compact' ? 'comfortable' : 'compact')">Toggle density ({{ theme.density() }})</button>
        </div>
      </gfk-tab>
    </gfk-tabs>
  `,
})
export class ComponentsPage {
  protected readonly toast = inject(GfkToastService);
  protected readonly theme = inject(GfkThemeService);
  private readonly dialog = inject(GfkDialogService);
  protected readonly variants = ['solid', 'outline', 'soft', 'ghost', 'link'] as const;
  protected readonly intents = ['primary', 'secondary', 'success', 'warning', 'danger', 'neutral'] as const;

  protected async confirm(): Promise<void> {
    const ok = await this.dialog.confirm({ title: 'Delete report?', message: 'This cannot be undone.', confirmText: 'Delete report', intent: 'danger' });
    this.toast.info(ok ? 'Deleted' : 'Kept');
  }
}

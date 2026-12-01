import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GfkAvatar } from '@gic-forge-kit/ngx/avatar';
import { GFK_LAYOUT } from '@gic-forge-kit/ngx/layout';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, GFK_LAYOUT, GfkAvatar],
  template: `
    <gfk-shell>
      <gfk-app-bar>
        <a gfkAppBarBrand routerLink="/">GIC Forge Kit</a>
        <gfk-theme-toggle />
        <gfk-avatar name="Ada Lovelace" size="sm" />
      </gfk-app-bar>
      <gfk-nav-rail label="Main">
        <a gfkNavRailItem icon="dashboard" label="Dashboard" routerLink="/" routerLinkActive="is-active" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{ exact: true }"></a>
        <a gfkNavRailItem icon="receipt_long" label="Orders" routerLink="/orders" routerLinkActive="is-active" ariaCurrentWhenActive="page" badge="3"></a>
        <a gfkNavRailItem icon="person_add" label="New customer" routerLink="/form" routerLinkActive="is-active" ariaCurrentWhenActive="page"></a>
        <a gfkNavRailItem icon="widgets" label="Components" routerLink="/components" routerLinkActive="is-active" ariaCurrentWhenActive="page"></a>
        <a gfkNavRailItem gfkNavRailFooter icon="settings" label="Settings" href="#"></a>
      </gfk-nav-rail>
      <router-outlet />
    </gfk-shell>
  `,
})
export class App {}

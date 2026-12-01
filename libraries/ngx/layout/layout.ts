import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, booleanAttribute, computed, inject, input } from '@angular/core';
import { GfkIcon, GfkThemeService } from '@gic-forge-kit/ngx';

/**
 * Application frame: app bar on top, navigation rail on the left (bottom tab bar on mobile), main content.
 * Includes a "Skip to content" link for keyboard users.
 * @example
 * <gfk-shell>
 *   <gfk-app-bar>…</gfk-app-bar>
 *   <gfk-nav-rail>…</gfk-nav-rail>
 *   <router-outlet />
 * </gfk-shell>
 */
@Component({
  selector: 'gfk-shell',
  template: `
    <a class="gfk-skip-link" [href]="'#' + mainId()">{{ skipLabel() }}</a>
    <ng-content select="gfk-app-bar, [gfkAppBar]" />
    <ng-content select="gfk-nav-rail, [gfkNavRail]" />
    <main class="gfk-shell__main" [id]="mainId()" tabindex="-1"><ng-content /></main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-shell', '[class.gfk-shell--no-rail]': 'noRail()' },
})
export class GfkShell {
  readonly mainId = input('gfk-main');
  readonly skipLabel = input('Skip to content');
  readonly noRail = input(false, { transform: booleanAttribute });
}

/** Translucent top bar with the brand stripe. Put the brand in `[gfkAppBarBrand]`, everything else is right-aligned. */
@Component({
  selector: 'gfk-app-bar',
  template: `
    <ng-content select="[gfkAppBarStart]" />
    <ng-content select="[gfkAppBarBrand]" />
    <span class="gfk-app-bar__spacer"></span>
    <div class="gfk-app-bar__actions"><ng-content /></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-app-bar', role: 'banner' },
})
export class GfkAppBar {}

@Directive({ selector: '[gfkAppBarBrand]', host: { class: 'gfk-app-bar__brand' } })
export class GfkAppBarBrand {}

/** Left navigation rail (icon above label, 88px by default – `layout.navRailWidth` in gfk.config.json). */
@Component({
  selector: 'gfk-nav-rail',
  template: `
    <ng-content />
    <div class="gfk-nav-rail__footer"><ng-content select="[gfkNavRailFooter]" /></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-nav-rail', role: 'navigation', '[attr.aria-label]': 'label()' },
})
export class GfkNavRail {
  readonly label = input('Main');
}

/**
 * One rail destination. Use on `<a>` with the router:
 * `<a gfkNavRailItem icon="home" label="Home" routerLink="/" routerLinkActive="is-active" ariaCurrentWhenActive="page"></a>`
 */
@Component({
  selector: 'a[gfkNavRailItem], button[gfkNavRailItem]',
  imports: [GfkIcon],
  template: `
    <span class="gfk-nav-rail__icon"><gfk-icon [name]="icon()" /></span>
    <span class="gfk-nav-rail__label">{{ label() }}</span>
    @if (badge()) {
      <span class="gfk-nav-rail__badge" aria-hidden="true">{{ badge() }}</span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'gfk-nav-rail__item',
    '[class.is-active]': 'active()',
    '[attr.aria-current]': 'active() ? "page" : null',
    '[attr.aria-label]': 'badge() ? label() + ", " + badge() : null',
  },
})
export class GfkNavRailItem {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly badge = input<string | number | null>(null);
  /** Set when not using routerLinkActive. */
  readonly active = input(false, { transform: booleanAttribute });
}

@Directive({ selector: '[gfkNavRailFooter]' })
export class GfkNavRailFooter {}

export interface GfkBreadcrumbItem {
  label: string;
  href?: string;
}

@Component({
  selector: 'gfk-breadcrumb',
  template: `
    <ol>
      @for (item of items(); track $index; let last = $last) {
        <li>
          @if (item.href && !last) {
            <a [href]="item.href">{{ item.label }}</a>
          } @else {
            <span [attr.aria-current]="last ? 'page' : null">{{ item.label }}</span>
          }
        </li>
      }
      <ng-content />
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-breadcrumb', role: 'navigation', '[attr.aria-label]': 'label()' },
})
export class GfkBreadcrumb {
  readonly items = input<GfkBreadcrumbItem[]>([]);
  readonly label = input('Breadcrumb');
}

/** Page title row with optional breadcrumb above and actions on the right. */
@Component({
  selector: 'gfk-page-header',
  template: `
    <div>
      <ng-content select="gfk-breadcrumb" />
      <h1 class="gfk-page-header__title">{{ title() }}</h1>
      @if (subtitle()) {
        <p class="gfk-page-header__subtitle">{{ subtitle() }}</p>
      }
    </div>
    <div class="gfk-flex gfk-gap-2 gfk-flex-wrap"><ng-content /></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-page-header' },
})
export class GfkPageHeader {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
}

/** Light / dark switch for the app bar. Light is the default; dark only by choice. */
@Component({
  selector: 'gfk-theme-toggle',
  imports: [GfkIcon],
  template: `
    <button type="button" class="gfk-btn gfk-btn--ghost gfk-btn--neutral gfk-btn--md gfk-btn--icon-only" [attr.aria-label]="theme.isDark() ? lightLabel() : darkLabel()" [attr.title]="theme.isDark() ? lightLabel() : darkLabel()" (click)="theme.toggleTheme()">
      <gfk-icon [name]="icon()" />
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class GfkThemeToggle {
  protected readonly theme = inject(GfkThemeService);
  readonly darkLabel = input('Switch to dark mode');
  readonly lightLabel = input('Switch to light mode');
  protected readonly icon = computed(() => (this.theme.isDark() ? 'gfk:light-mode' : 'gfk:dark-mode'));
}

export const GFK_LAYOUT = [GfkShell, GfkAppBar, GfkAppBarBrand, GfkNavRail, GfkNavRailItem, GfkNavRailFooter, GfkBreadcrumb, GfkPageHeader, GfkThemeToggle] as const;

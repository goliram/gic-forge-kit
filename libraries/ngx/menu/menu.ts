import { CdkMenu, CdkMenuItem, CdkMenuItemCheckbox, CdkMenuTrigger } from '@angular/cdk/menu';
import { Directive, booleanAttribute, input } from '@angular/core';

/**
 * Dropdown menu (CDK Menu: keyboard navigation, typeahead, focus management).
 * @example
 * <button gfkButton variant="ghost" [gfkMenuTriggerFor]="menu">Actions</button>
 * <ng-template #menu>
 *   <div gfkMenu>
 *     <button gfkMenuItem (triggered)="edit()">Edit</button>
 *     <button gfkMenuItem intent="danger" (triggered)="remove()">Delete</button>
 *   </div>
 * </ng-template>
 */
@Directive({
  selector: '[gfkMenuTriggerFor]',
  hostDirectives: [
    {
      directive: CdkMenuTrigger,
      inputs: ['cdkMenuTriggerFor: gfkMenuTriggerFor', 'cdkMenuPosition: gfkMenuPosition', 'cdkMenuTriggerData: gfkMenuTriggerData'],
      outputs: ['cdkMenuOpened: menuOpened', 'cdkMenuClosed: menuClosed'],
    },
  ],
})
export class GfkMenuTrigger {}

@Directive({
  selector: '[gfkMenu]',
  hostDirectives: [{ directive: CdkMenu, outputs: ['closed'] }],
  host: { class: 'gfk-menu' },
})
export class GfkMenu {}

@Directive({
  selector: '[gfkMenuItem]',
  hostDirectives: [{ directive: CdkMenuItem, inputs: ['cdkMenuItemDisabled: disabled'], outputs: ['cdkMenuItemTriggered: triggered'] }],
  host: { class: 'gfk-menu__item', '[class.gfk-menu__item--danger]': 'intent() === "danger"' },
})
export class GfkMenuItem {
  readonly intent = input<'default' | 'danger'>('default');
}

/** Menu item with a check state (e.g. column visibility). */
@Directive({
  selector: '[gfkMenuItemCheckbox]',
  hostDirectives: [
    {
      directive: CdkMenuItemCheckbox,
      inputs: ['cdkMenuItemChecked: checked', 'cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
  ],
  host: { class: 'gfk-menu__item' },
})
export class GfkMenuItemCheckbox {
  readonly keepOpen = input(false, { transform: booleanAttribute });
}

@Directive({ selector: '[gfkMenuSeparator]', host: { class: 'gfk-menu__separator', role: 'separator' } })
export class GfkMenuSeparator {}

@Directive({ selector: '[gfkMenuLabel]', host: { class: 'gfk-menu__label' } })
export class GfkMenuLabel {}

export const GFK_MENU = [GfkMenuTrigger, GfkMenu, GfkMenuItem, GfkMenuItemCheckbox, GfkMenuSeparator, GfkMenuLabel] as const;

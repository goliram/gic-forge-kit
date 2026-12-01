import { Dialog, DialogConfig, DialogRef, DIALOG_DATA } from '@angular/cdk/dialog';
import { ComponentType } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  Injectable,
  TemplateRef,
  ViewEncapsulation,
  inject,
  input,
} from '@angular/core';
import { GfkIcon, type GfkIntent } from '@gic-forge-kit/ngx';
import { GfkButton } from '@gic-forge-kit/ngx/button';

export interface GfkDialogOptions<D = unknown> {
  data?: D;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Close when the backdrop is clicked. Default `true`. */
  closeOnBackdrop?: boolean;
  ariaLabel?: string;
  /** Full CDK config for anything not covered above. */
  cdk?: Partial<DialogConfig<D, DialogRef<any, any>>>;
}

/**
 * Opens dialogs (CDK Dialog: focus trap, Escape, focus restore, scroll block). Bottom sheet on mobile via CSS.
 * @example const ref = dialog.open(EditUserDialog, { data: user, size: 'lg' }); ref.closed.subscribe(...)
 */
@Injectable({ providedIn: 'root' })
export class GfkDialogService {
  private readonly dialog = inject(Dialog);

  open<R = unknown, D = unknown, C = unknown>(content: ComponentType<C> | TemplateRef<C>, options: GfkDialogOptions<D> = {}): DialogRef<R, C> {
    const size = options.size ?? 'md';
    const config: DialogConfig<D, DialogRef<R, C>> = {
      data: options.data,
      disableClose: options.closeOnBackdrop === false,
      ariaLabel: options.ariaLabel,
      panelClass: ['gfk-dialog', `gfk-dialog--${size}`],
      backdropClass: 'gfk-backdrop',
      autoFocus: 'first-tabbable',
      restoreFocus: true,
      ...(options.cdk as Partial<DialogConfig<D, DialogRef<R, C>>>),
    };
    return this.dialog.open<R, D, C>(content as ComponentType<C>, config);
  }

  /**
   * Confirmation dialog. Resolves `true` when confirmed.
   * @example if (await dialog.confirm({ title: 'Delete invoice?', confirmText: 'Delete invoice', intent: 'danger' })) …
   */
  confirm(options: GfkConfirmOptions): Promise<boolean> {
    const ref = this.open<boolean, GfkConfirmOptions>(GfkConfirmDialog, { data: options, size: 'sm', ariaLabel: options.title });
    return new Promise((resolve) => ref.closed.subscribe((r) => resolve(r === true)));
  }
}

export interface GfkConfirmOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  intent?: GfkIntent;
}

/** Layout pieces for dialog content. */
@Component({
  selector: 'gfk-dialog-header',
  imports: [GfkIcon, GfkButton],
  template: `
    <h2 class="gfk-dialog__title" [id]="titleId()"><ng-content /></h2>
    @if (closable()) {
      <button gfkButton variant="ghost" intent="neutral" size="sm" iconOnly type="button" [attr.aria-label]="closeLabel()" (click)="ref?.close()">
        <gfk-icon name="gfk:close" size="sm" />
      </button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-dialog__header' },
})
export class GfkDialogHeader {
  protected readonly ref = inject(DialogRef, { optional: true });
  readonly closable = input(true);
  readonly closeLabel = input('Close');
  readonly titleId = input<string>();
}

@Directive({ selector: 'gfk-dialog-body, [gfkDialogBody]', host: { class: 'gfk-dialog__body' } })
export class GfkDialogBody {}

@Directive({ selector: 'gfk-dialog-footer, [gfkDialogFooter]', host: { class: 'gfk-dialog__footer' } })
export class GfkDialogFooter {}

/** Closes the surrounding dialog with an optional result. @example <button gfkDialogClose="saved">OK</button> */
@Directive({ selector: '[gfkDialogClose]', host: { '(click)': 'ref?.close(result())' } })
export class GfkDialogClose {
  protected readonly ref = inject(DialogRef, { optional: true });
  readonly result = input<unknown>(undefined, { alias: 'gfkDialogClose' });
}

@Component({
  selector: 'gfk-confirm-dialog',
  imports: [GfkDialogHeader, GfkDialogBody, GfkDialogFooter, GfkButton],
  template: `
    <gfk-dialog-header [closable]="false">{{ data.title }}</gfk-dialog-header>
    @if (data.message) {
      <gfk-dialog-body>{{ data.message }}</gfk-dialog-body>
    }
    <gfk-dialog-footer>
      <button gfkButton variant="outline" intent="neutral" type="button" (click)="ref.close(false)">{{ data.cancelText ?? 'Cancel' }}</button>
      <button gfkButton [intent]="data.intent ?? 'primary'" type="button" (click)="ref.close(true)">{{ data.confirmText ?? 'Confirm' }}</button>
    </gfk-dialog-footer>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GfkConfirmDialog {
  protected readonly data = inject<GfkConfirmOptions>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<boolean>>(DialogRef);
}

export { DialogRef as GfkDialogRef, DIALOG_DATA as GFK_DIALOG_DATA };
export const GFK_DIALOG = [GfkDialogHeader, GfkDialogBody, GfkDialogFooter, GfkDialogClose] as const;

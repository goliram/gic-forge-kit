import { OverlayRef, createFlexibleConnectedPositionStrategy, createOverlayRef, ConnectedPosition } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  Injector,
  OnDestroy,
  ViewEncapsulation,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { createId } from '@gic-forge-kit/js-utils/a11y';

export type GfkTooltipPosition = 'top' | 'bottom' | 'start' | 'end';

const POSITIONS: Record<GfkTooltipPosition, ConnectedPosition[]> = {
  top: [
    { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -6 },
    { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: 6 },
  ],
  bottom: [
    { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: 6 },
    { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -6 },
  ],
  start: [
    { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -6 },
    { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: 6 },
  ],
  end: [
    { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: 6 },
    { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -6 },
  ],
};

@Component({
  selector: 'gfk-tooltip-panel',
  template: '{{ text() }}',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-tooltip', role: 'tooltip', '[id]': 'id()' },
})
export class GfkTooltipPanel {
  readonly text = signal('');
  readonly id = signal('');
}

/**
 * Short hint on hover and keyboard focus. Escape closes it. Linked with `aria-describedby`.
 * Do not put essential information only in a tooltip (touch devices have no hover).
 * @example <button gfkButton iconOnly aria-label="Refresh" gfkTooltip="Refresh data">…</button>
 */
@Directive({
  selector: '[gfkTooltip]',
  host: {
    '(mouseenter)': 'show()',
    '(mouseleave)': 'hide()',
    '(focusin)': 'show(0)',
    '(focusout)': 'hide()',
    '(keydown.escape)': 'hide(0)',
    '[attr.aria-describedby]': 'visible() ? panelId : null',
  },
})
export class GfkTooltip implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private overlayRef?: OverlayRef;
  private timer?: ReturnType<typeof setTimeout>;
  protected readonly panelId = createId('gfk-tooltip');
  protected readonly visible = signal(false);

  readonly text = input.required<string>({ alias: 'gfkTooltip' });
  readonly position = input<GfkTooltipPosition>('top', { alias: 'gfkTooltipPosition' });
  readonly delay = input(400, { alias: 'gfkTooltipDelay', transform: numberAttribute });

  show(delay = this.delay()): void {
    if (!this.text()) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.attach(), delay);
  }

  hide(delay = 80): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.detach(), delay);
  }

  private attach(): void {
    if (!this.overlayRef) {
      const strategy = createFlexibleConnectedPositionStrategy(this.injector, this.host)
        .withPositions(POSITIONS[this.position()])
        .withPush(true)
        .withViewportMargin(8);
      this.overlayRef = createOverlayRef(this.injector, { positionStrategy: strategy, panelClass: 'gfk-tooltip-pane' });
    }
    if (!this.overlayRef.hasAttached()) {
      const ref = this.overlayRef.attach(new ComponentPortal(GfkTooltipPanel));
      ref.instance.text.set(this.text());
      ref.instance.id.set(this.panelId);
    }
    this.visible.set(true);
  }

  private detach(): void {
    this.overlayRef?.detach();
    this.visible.set(false);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
    this.overlayRef?.dispose();
  }
}

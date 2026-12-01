import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  Injectable,
  ViewEncapsulation,
  createComponent,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { GfkIcon, type GfkIntent } from '@gic-forge-kit/ngx';

export interface GfkToastOptions {
  title?: string;
  message: string;
  intent?: GfkIntent;
  /** ms before it disappears; 0 keeps it until closed. Default 5000 (errors: 0). */
  duration?: number;
  action?: { label: string; run: () => void };
}

export interface GfkToast extends Required<Pick<GfkToastOptions, 'message' | 'intent' | 'duration'>> {
  id: number;
  title?: string;
  action?: GfkToastOptions['action'];
}

const ICONS: Partial<Record<GfkIntent, string>> = { success: 'gfk:success', warning: 'gfk:warning', danger: 'gfk:error', info: 'gfk:info' };

/**
 * Brief notifications. The region is added to `<body>` automatically and is a polite live region.
 * @example toast.success('Invoice saved'); toast.show({ message: 'Deleted', action: { label: 'Undo', run: undo } })
 */
@Injectable({ providedIn: 'root' })
export class GfkToastService {
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly document = inject(DOCUMENT);
  private nextId = 1;
  private attached = false;
  readonly toasts = signal<GfkToast[]>([]);

  show(options: GfkToastOptions): number {
    this.ensureRegion();
    const intent = options.intent ?? 'neutral';
    const toast: GfkToast = {
      id: this.nextId++,
      title: options.title,
      message: options.message,
      intent,
      duration: options.duration ?? (intent === 'danger' ? 0 : 5000),
      action: options.action,
    };
    this.toasts.update((list) => [...list.slice(-4), toast]);
    if (toast.duration > 0) setTimeout(() => this.dismiss(toast.id), toast.duration);
    return toast.id;
  }

  success(message: string, title?: string): number {
    return this.show({ message, title, intent: 'success' });
  }
  error(message: string, title?: string): number {
    return this.show({ message, title, intent: 'danger' });
  }
  info(message: string, title?: string): number {
    return this.show({ message, title, intent: 'info' });
  }
  warning(message: string, title?: string): number {
    return this.show({ message, title, intent: 'warning' });
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  clear(): void {
    this.toasts.set([]);
  }

  private ensureRegion(): void {
    if (this.attached || !this.document.body) return;
    this.attached = true;
    const ref = createComponent(GfkToastRegion, { environmentInjector: this.injector });
    this.appRef.attachView(ref.hostView);
    this.document.body.appendChild(ref.location.nativeElement);
  }
}

@Component({
  selector: 'gfk-toast-region',
  imports: [GfkIcon],
  template: `
    @for (t of service.toasts(); track t.id) {
      <div class="gfk-toast" [class]="'gfk-toast--' + t.intent" [attr.role]="t.intent === 'danger' ? 'alert' : 'status'">
        <gfk-icon [name]="icon(t.intent)" />
        <div class="gfk-toast__content">
          @if (t.title) {
            <div class="gfk-toast__title">{{ t.title }}</div>
          }
          <div>{{ t.message }}</div>
        </div>
        @if (t.action; as action) {
          <button type="button" class="gfk-btn gfk-btn--ghost gfk-btn--primary gfk-btn--sm" (click)="action.run(); service.dismiss(t.id)">{{ action.label }}</button>
        }
        <button type="button" class="gfk-btn gfk-btn--ghost gfk-btn--neutral gfk-btn--sm gfk-btn--icon-only" aria-label="Dismiss" (click)="service.dismiss(t.id)">
          <gfk-icon name="gfk:close" size="sm" />
        </button>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-toast-region', 'aria-live': 'polite' },
})
export class GfkToastRegion {
  protected readonly service = inject(GfkToastService);
  protected icon(intent: GfkIntent): string {
    return ICONS[intent] ?? 'gfk:info';
  }
}

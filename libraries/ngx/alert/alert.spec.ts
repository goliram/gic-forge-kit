import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GfkAlert } from './alert';

@Component({
  imports: [GfkAlert],
  template: `
    <gfk-alert [intent]="intent()" title="Payment failed" [dismissible]="dismissible()" (dismissed)="dismissed = dismissed + 1">
      Card was declined.
      <button gfkAlertActions type="button">Retry</button>
    </gfk-alert>
  `,
})
class Host {
  intent = signal<'info' | 'success' | 'warning' | 'danger'>('danger');
  dismissible = signal(true);
  dismissed = 0;
}

describe('GfkAlert', () => {
  it('announces errors and warnings as alerts, everything else as status', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const alert: HTMLElement = f.nativeElement.querySelector('gfk-alert');
    expect(alert.getAttribute('role')).toBe('alert');
    expect(alert.className).toContain('gfk-alert--danger');
    expect(alert.querySelector('.gfk-alert__title')!.textContent).toBe('Payment failed');
    expect(alert.querySelector('gfk-icon')!.getAttribute('data-icon')).toBe('gfk:error');

    f.componentInstance.intent.set('success');
    f.detectChanges();
    expect(alert.getAttribute('role')).toBe('status');
    expect(alert.querySelector('gfk-icon')!.getAttribute('data-icon')).toBe('gfk:success');
  });

  it('emits dismissed from a labelled close button', () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const close = f.nativeElement.querySelector('.gfk-alert__close') as HTMLButtonElement;
    expect(close.getAttribute('aria-label')).toBe('Dismiss');
    close.click();
    expect(f.componentInstance.dismissed).toBe(1);

    f.componentInstance.dismissible.set(false);
    f.detectChanges();
    expect(f.nativeElement.querySelector('.gfk-alert__close')).toBeNull();
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await expectNoAxeViolations(f.nativeElement);
  });
});

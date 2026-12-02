import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GFK_CHOICE } from './choice';

@Component({
  imports: [GFK_CHOICE, ReactiveFormsModule],
  template: `
    <gfk-checkbox [formControl]="agree" description="Required to continue">I agree</gfk-checkbox>
    <gfk-switch [formControl]="notify">Notifications</gfk-switch>
    <gfk-radio-group label="Plan" [formControl]="plan">
      <gfk-radio value="basic">Basic</gfk-radio>
      <gfk-radio value="pro">Pro</gfk-radio>
    </gfk-radio-group>
  `,
})
class Host {
  agree = new FormControl(false);
  notify = new FormControl(true);
  plan = new FormControl('basic');
}

describe('choice controls', () => {
  it('bind to reactive forms', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await f.whenStable();
    const el: HTMLElement = f.nativeElement;
    const [checkbox, sw] = Array.from(el.querySelectorAll<HTMLInputElement>('input[type=checkbox]'));
    expect(checkbox!.checked).toBe(false);
    expect(sw!.checked).toBe(true);
    expect(sw!.getAttribute('role')).toBe('switch');
    expect(checkbox!.getAttribute('aria-describedby')).toBeTruthy();
    checkbox!.click();
    expect(f.componentInstance.agree.value).toBe(true);
    const radios = el.querySelectorAll<HTMLInputElement>('input[type=radio]');
    expect(radios[0]!.checked).toBe(true);
    expect(radios[0]!.name).toBe(radios[1]!.name);
    radios[1]!.click();
    f.detectChanges();
    expect(f.componentInstance.plan.value).toBe('pro');
    f.componentInstance.notify.disable();
    f.detectChanges();
    await f.whenStable();
    expect(sw!.disabled).toBe(true);
    expect(el.querySelector('legend')!.textContent).toContain('Plan');
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await f.whenStable();
    await expectNoAxeViolations(f.nativeElement);
  });
});

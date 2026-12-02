import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe';
import { GFK_FORM_FIELD } from './form-field';

@Component({
  imports: [GFK_FORM_FIELD, ReactiveFormsModule],
  template: `
    <gfk-form-field label="Email" hint="Work address">
      <input gfkInput type="email" [formControl]="email" />
    </gfk-form-field>
    <gfk-form-field label="Server" [error]="serverError">
      <select gfkInput><option>a</option></select>
    </gfk-form-field>
  `,
})
class Host {
  email = new FormControl('', [Validators.required, Validators.email]);
  serverError: string | null = null;
}

describe('GfkFormField', () => {
  it('links label, hint and required state', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await f.whenStable();
    const el: HTMLElement = f.nativeElement;
    const input = el.querySelector('input')!;
    const label = el.querySelector('label')!;
    expect(label.getAttribute('for')).toBe(input.id);
    expect(label.textContent).toContain('*');
    expect(input.getAttribute('aria-required')).toBe('true');
    const hint = el.querySelector('.gfk-field__hint')!;
    expect(input.getAttribute('aria-describedby')).toBe(hint.id);
  });

  it('shows validation errors after touch', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const input = el.querySelector('input')!;
    expect(el.querySelector('.gfk-field__error')).toBeNull();
    input.dispatchEvent(new Event('blur'));
    f.componentInstance.email.markAsTouched();
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    const error = el.querySelector('.gfk-field__error')!;
    expect(error.textContent).toContain('Email is required');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
    f.componentInstance.email.setValue('nope');
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    expect(el.querySelector('.gfk-field__error')!.textContent).toContain('valid email');
  });

  it('wraps selects with a chevron and shows explicit errors', async () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.serverError = 'Server unavailable';
    f.detectChanges();
    await f.whenStable();
    const groups = f.nativeElement.querySelectorAll('.gfk-input-group');
    expect(groups[1].classList).toContain('gfk-select');
    expect(f.nativeElement.textContent).toContain('Server unavailable');
  });

  it('has no axe violations', async () => {
    const f = TestBed.createComponent(Host);
    f.detectChanges();
    await f.whenStable();
    await expectNoAxeViolations(f.nativeElement);
  });
});

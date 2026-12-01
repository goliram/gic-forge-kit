import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GfkIcon } from '@gic-forge-kit/ngx';
import { GfkAlert } from '@gic-forge-kit/ngx/alert';
import { GfkButton } from '@gic-forge-kit/ngx/button';
import { GFK_CARD } from '@gic-forge-kit/ngx/card';
import { GFK_CHOICE } from '@gic-forge-kit/ngx/choice';
import { GFK_FORM_FIELD } from '@gic-forge-kit/ngx/form-field';
import { GfkBreadcrumb, GfkPageHeader } from '@gic-forge-kit/ngx/layout';
import { GfkToastService } from '@gic-forge-kit/ngx/toast';

@Component({
  selector: 'app-form',
  imports: [ReactiveFormsModule, GFK_FORM_FIELD, GFK_CHOICE, GFK_CARD, GfkButton, GfkIcon, GfkAlert, GfkPageHeader, GfkBreadcrumb],
  template: `
    <gfk-page-header title="New customer" subtitle="Validation shows after you leave a field or submit">
      <gfk-breadcrumb [items]="[{ label: 'Customers', href: '#' }, { label: 'New customer' }]" />
    </gfk-page-header>
    <gfk-card style="max-width: 760px">
      <form class="gfk-form gfk-card__body" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        @if (submitted() && form.invalid) {
          <gfk-alert intent="danger" title="Please fix the highlighted fields" />
        }
        <div class="gfk-form__row">
          <gfk-form-field label="First name"><input gfkInput formControlName="firstName" autocomplete="given-name" /></gfk-form-field>
          <gfk-form-field label="Last name"><input gfkInput formControlName="lastName" autocomplete="family-name" /></gfk-form-field>
        </div>
        <gfk-form-field label="Work email" hint="Used for invoices">
          <gfk-icon gfkPrefix name="mail" size="sm" />
          <input gfkInput type="email" formControlName="email" autocomplete="email" />
        </gfk-form-field>
        <div class="gfk-form__row">
          <gfk-form-field label="Country">
            <select gfkInput formControlName="country">
              <option value="">Choose…</option>
              <option>Singapore</option>
              <option>United Kingdom</option>
              <option>United States</option>
            </select>
          </gfk-form-field>
          <gfk-form-field label="Credit limit" hint="SGD">
            <input gfkInput type="number" formControlName="limit" min="0" />
          </gfk-form-field>
        </div>
        <gfk-form-field label="Notes"><textarea gfkInput formControlName="notes" rows="3"></textarea></gfk-form-field>
        <gfk-radio-group label="Plan" formControlName="plan" orientation="horizontal">
          <gfk-radio value="standard">Standard</gfk-radio>
          <gfk-radio value="premium" description="Priority support">Premium</gfk-radio>
        </gfk-radio-group>
        <gfk-switch formControlName="newsletter" description="Monthly product news">Subscribe to newsletter</gfk-switch>
        <gfk-checkbox formControlName="terms">I confirm the customer accepted the terms</gfk-checkbox>
        <div class="gfk-form__actions">
          <button gfkButton type="button" variant="outline" intent="neutral" (click)="form.reset()">Cancel</button>
          <button gfkButton type="submit" [loading]="saving()">Create customer</button>
        </div>
      </form>
    </gfk-card>
  `,
})
export class FormPage {
  private readonly toast = inject(GfkToastService);
  protected readonly submitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    country: ['', Validators.required],
    limit: [5000, [Validators.min(0), Validators.max(100000)]],
    notes: ['', Validators.maxLength(200)],
    plan: ['standard'],
    newsletter: [true],
    terms: [false, Validators.requiredTrue],
  });

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    setTimeout(() => {
      this.saving.set(false);
      this.toast.success(`${this.form.value.firstName} ${this.form.value.lastName} created`);
      this.form.reset();
      this.submitted.set(false);
    }, 900);
  }
}

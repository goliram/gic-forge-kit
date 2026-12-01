import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { createId } from '@gic-forge-kit/js-utils/a11y';

@Directive()
abstract class GfkBooleanControl implements ControlValueAccessor {
  readonly checked = model(false);
  readonly disabled = model(false);
  readonly description = input<string>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly inputId = createId('gfk-choice');
  readonly descriptionId = `${this.inputId}-desc`;
  protected onChange: (v: boolean) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  writeValue(value: unknown): void {
    this.checked.set(!!value);
  }
  registerOnChange(fn: (v: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
  protected toggle(event: Event): void {
    const value = (event.target as HTMLInputElement).checked;
    this.checked.set(value);
    this.onChange(value);
  }
}

/** Checkbox with label, optional description and indeterminate state. Works with forms and `[(checked)]`. */
@Component({
  selector: 'gfk-checkbox',
  template: `
    <label class="gfk-checkbox">
      <input
        type="checkbox"
        class="gfk-checkbox__input"
        [id]="inputId"
        [checked]="checked()"
        [indeterminate]="indeterminate()"
        [disabled]="disabled()"
        [attr.aria-invalid]="invalid() || null"
        [attr.aria-describedby]="description() ? descriptionId : null"
        (change)="toggle($event)"
        (blur)="onTouched()"
      />
      <span class="gfk-checkbox__text">
        <span><ng-content /></span>
        @if (description()) {
          <span class="gfk-checkbox__description" [id]="descriptionId">{{ description() }}</span>
        }
      </span>
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => GfkCheckbox), multi: true }],
})
export class GfkCheckbox extends GfkBooleanControl {
  readonly indeterminate = model(false);
  protected override toggle(event: Event): void {
    this.indeterminate.set(false);
    super.toggle(event);
  }
}

/** On/off switch for settings that apply immediately. */
@Component({
  selector: 'gfk-switch',
  template: `
    <label class="gfk-switch">
      <input
        type="checkbox"
        role="switch"
        class="gfk-switch__input"
        [id]="inputId"
        [checked]="checked()"
        [disabled]="disabled()"
        [attr.aria-checked]="checked()"
        [attr.aria-describedby]="description() ? descriptionId : null"
        (change)="toggle($event)"
        (blur)="onTouched()"
      />
      <span class="gfk-switch__text">
        <span><ng-content /></span>
        @if (description()) {
          <span class="gfk-switch__description" [id]="descriptionId">{{ description() }}</span>
        }
      </span>
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => GfkSwitch), multi: true }],
})
export class GfkSwitch extends GfkBooleanControl {}

/**
 * Radio group rendered as a `fieldset` with a `legend`.
 * @example
 * <gfk-radio-group label="Delivery" formControlName="delivery">
 *   <gfk-radio value="standard">Standard</gfk-radio>
 *   <gfk-radio value="express" description="Next day">Express</gfk-radio>
 * </gfk-radio-group>
 */
@Component({
  selector: 'gfk-radio-group',
  template: `
    <fieldset class="gfk-choice-group" [class.gfk-choice-group--horizontal]="orientation() === 'horizontal'" role="radiogroup" [attr.aria-invalid]="invalid() || null">
      @if (label()) {
        <legend class="gfk-field__label">{{ label() }}</legend>
      }
      <ng-content />
    </fieldset>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => GfkRadioGroup), multi: true }],
})
export class GfkRadioGroup<T = unknown> implements ControlValueAccessor {
  readonly value = model<T | null>(null);
  readonly disabled = model(false);
  readonly label = input<string>();
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly name = input(createId('gfk-radio-group'));
  private onChange: (v: T) => void = () => undefined;
  onTouched: () => void = () => undefined;

  writeValue(value: T): void {
    this.value.set(value);
  }
  registerOnChange(fn: (v: T) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
  select(value: T): void {
    this.value.set(value);
    this.onChange(value);
  }
}

@Component({
  selector: 'gfk-radio',
  template: `
    <label class="gfk-radio">
      <input
        type="radio"
        class="gfk-radio__input"
        [name]="group.name()"
        [checked]="isChecked()"
        [disabled]="group.disabled() || disabled()"
        [attr.aria-describedby]="description() ? descriptionId : null"
        (change)="group.select(value())"
        (blur)="group.onTouched()"
      />
      <span class="gfk-radio__text">
        <span><ng-content /></span>
        @if (description()) {
          <span class="gfk-radio__description" [id]="descriptionId">{{ description() }}</span>
        }
      </span>
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class GfkRadio<T = unknown> {
  protected readonly group = inject<GfkRadioGroup<T>>(GfkRadioGroup);
  readonly value = input.required<T>();
  readonly description = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly descriptionId = createId('gfk-radio-desc');
  protected readonly isChecked = computed(() => this.group.value() === this.value());
}

export const GFK_CHOICE = [GfkCheckbox, GfkSwitch, GfkRadioGroup, GfkRadio] as const;

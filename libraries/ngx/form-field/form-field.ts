import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  InjectionToken,
  OnInit,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgControl, Validators } from '@angular/forms';
import { GfkIcon } from '@gic-forge-kit/ngx';
import { createId } from '@gic-forge-kit/js-utils/a11y';

export type GfkErrorMessages = Record<string, (error: unknown, label: string) => string>;

/** Default validation messages. Override with `provideGfkErrorMessages({...})`. */
const ERROR_MESSAGES: GfkErrorMessages = {
  required: (_e, label) => `${label || 'This field'} is required`,
  email: () => 'Enter a valid email address',
  minlength: (e) => `Enter at least ${(e as { requiredLength: number }).requiredLength} characters`,
  maxlength: (e) => `Enter no more than ${(e as { requiredLength: number }).requiredLength} characters`,
  min: (e) => `Enter ${(e as { min: number }).min} or more`,
  max: (e) => `Enter ${(e as { max: number }).max} or less`,
  pattern: () => 'Enter a value in the correct format',
};

export const GFK_ERROR_MESSAGES = new InjectionToken<GfkErrorMessages>('GFK_ERROR_MESSAGES', {
  providedIn: 'root',
  factory: () => ERROR_MESSAGES,
});

export function provideGfkErrorMessages(messages: Partial<GfkErrorMessages>) {
  return {
    provide: GFK_ERROR_MESSAGES,
    useFactory: () => ({ ...(inject(GFK_ERROR_MESSAGES, { skipSelf: true, optional: true }) ?? ERROR_MESSAGES), ...messages }),
  };
}

/** Marks projected content as the field's prefix (icon, currency). */
@Directive({ selector: '[gfkPrefix]' })
export class GfkPrefix {}

/** Marks projected content as the field's suffix (icon, unit, clear button). */
@Directive({ selector: '[gfkSuffix]' })
export class GfkSuffix {}

/**
 * Styles a native input, textarea or select and wires it to the surrounding `gfk-form-field`
 * (id, label, `aria-describedby`, `aria-invalid`, `aria-required`). Works with reactive forms, ngModel and signal forms.
 */
@Directive({
  selector: 'input[gfkInput], textarea[gfkInput], select[gfkInput]',
  exportAs: 'gfkInput',
  host: {
    class: 'gfk-input',
    '[class.gfk-input--sm]': 'size() === "sm"',
    '[class.gfk-input--lg]': 'size() === "lg"',
    '[id]': 'id()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-invalid]': 'showError() || null',
    '[attr.aria-required]': 'isRequired() || null',
    '(blur)': 'touched.set(true)',
  },
})
export class GfkInput implements OnInit {
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly field = inject(GfkFormField, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  readonly ngControl = inject(NgControl, { optional: true, self: true });

  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly idInput = input<string | undefined>(undefined, { alias: 'id' });

  private readonly generatedId = createId('gfk-input');
  readonly id = computed(() => this.idInput() ?? this.generatedId);
  readonly touched = signal(false);
  readonly errors = signal<Record<string, unknown> | null>(null);
  readonly invalid = signal(false);
  readonly isRequired = signal(false);
  readonly isSelect = this.el.tagName === 'SELECT';

  readonly showError = computed(() => (this.invalid() && this.touched()) || !!this.field?.error());
  protected readonly describedBy = computed(() => this.field?.describedBy() || null);

  constructor() {
    this.field?.registerControl(this);
  }

  ngOnInit(): void {
    this.isRequired.set(this.el.required);
    const control = this.ngControl?.control;
    if (!control) return;
    const sync = (): void => {
      this.invalid.set(control.invalid);
      this.errors.set(control.errors);
      this.touched.set(control.touched);
      this.isRequired.set(this.el.required || control.hasValidator(Validators.required));
    };
    sync();
    control.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(sync);
  }
}

/**
 * Label, hint, error and optional prefix/suffix around one control.
 * Errors show after the control is touched; messages come from validators or the `error` input.
 * @example
 * <gfk-form-field label="Email" hint="We never share it">
 *   <input gfkInput type="email" formControlName="email" />
 * </gfk-form-field>
 */
@Component({
  selector: 'gfk-form-field',
  imports: [GfkIcon],
  template: `
    @if (label()) {
      <label class="gfk-field__label" [attr.for]="control()?.id()">
        {{ label() }}
        @if (control()?.isRequired() || required()) {
          <span class="gfk-field__required" aria-hidden="true">*</span>
        }
      </label>
    }
    <div class="gfk-input-group" [class.gfk-input-group--has-prefix]="!!prefix()" [class.gfk-input-group--has-suffix]="!!suffix()" [class.gfk-select]="control()?.isSelect">
      @if (prefix()) {
        <span class="gfk-input-group__prefix"><ng-content select="[gfkPrefix]" /></span>
      }
      <ng-content />
      @if (suffix()) {
        <span class="gfk-input-group__suffix"><ng-content select="[gfkSuffix]" /></span>
      }
    </div>
    @if (errorText(); as message) {
      <div class="gfk-field__error" [id]="errorId"><gfk-icon name="gfk:error" size="xs" />{{ message }}</div>
    } @else if (hint()) {
      <div class="gfk-field__hint" [id]="hintId">{{ hint() }}</div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'gfk-field' },
})
export class GfkFormField {
  private readonly messages = inject(GFK_ERROR_MESSAGES);
  readonly label = input<string>();
  readonly hint = input<string>();
  /** Explicit error text; shown whenever set (e.g. server-side errors). */
  readonly error = input<string | null | undefined>();
  readonly required = input(false, { transform: booleanAttribute });

  protected readonly prefix = contentChild(GfkPrefix);
  protected readonly suffix = contentChild(GfkSuffix);
  readonly control = signal<GfkInput | null>(null);
  readonly hintId = createId('gfk-hint');
  readonly errorId = createId('gfk-error');

  readonly errorText = computed(() => {
    const explicit = this.error();
    if (explicit) return explicit;
    const c = this.control();
    if (!c || !c.invalid() || !c.touched()) return null;
    const errors = c.errors() ?? {};
    const key = Object.keys(errors)[0];
    if (!key) return null;
    const fn = this.messages[key];
    return fn ? fn(errors[key], this.label() ?? '') : 'Invalid value';
  });

  readonly describedBy = computed(() => (this.errorText() ? this.errorId : this.hint() ? this.hintId : ''));

  registerControl(control: GfkInput): void {
    this.control.set(control);
  }
}

export const GFK_FORM_FIELD = [GfkFormField, GfkInput, GfkPrefix, GfkSuffix] as const;

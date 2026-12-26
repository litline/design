import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LlColor, llColorClass } from '@litline/design/core';

export class LlCheckboxChange {
  constructor(
    readonly source: LlCheckbox,
    readonly checked: boolean,
  ) {}
}

/**
 * Checkbox: a box of ink with a lit mark.
 *
 *   <ll-checkbox formControlName="remember">Remove the location</ll-checkbox>
 */
@Component({
  selector: 'll-checkbox',
  exportAs: 'llCheckbox',
  template: `
    <label class="ll-checkbox__container" [attr.for]="inputId()">
      <span class="ll-checkbox__box">
        <input
          #native
          type="checkbox"
          class="ll-checkbox__input"
          [id]="inputId()"
          [checked]="checked()"
          [indeterminate]="indeterminate()"
          [disabled]="isDisabled()"
          [required]="required()"
          [attr.name]="name()"
          [attr.value]="value()"
          [attr.aria-label]="ariaLabel()"
          [attr.aria-labelledby]="ariaLabelledby()"
          [attr.aria-describedby]="ariaDescribedby()"
          [attr.aria-checked]="indeterminate() ? 'mixed' : null"
          (change)="onNativeChange($event)"
          (blur)="onTouched()"
          (click)="$event.stopPropagation()"
        />
        <svg class="ll-checkbox__mark" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          @if (indeterminate()) {
            <path d="M4 8h8" />
          } @else {
            <path d="M3.5 8.5l3 3 6-7" />
          }
        </svg>
      </span>
      <span class="ll-checkbox__label"><ng-content /></span>
    </label>
  `,
  styleUrl: 'checkbox.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => LlCheckbox), multi: true },
  ],
  host: {
    '[class]': '"ll-checkbox " + colorClass()',
    '[class.ll-checkbox--checked]': 'checked() || indeterminate()',
    '[class.ll-checkbox--disabled]': 'isDisabled()',
    '[class.ll-checkbox--before]': 'labelPosition() === "before"',
    '[attr.id]': 'null',
  },
})
export class LlCheckbox implements ControlValueAccessor {
  private readonly native = viewChild.required<ElementRef<HTMLInputElement>>('native');

  readonly id = input(inject(_IdGenerator).getId('ll-checkbox-'));
  readonly checked = model(false);
  readonly indeterminate = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly color = input<LlColor>('app');
  readonly labelPosition = input<'before' | 'after'>('after');
  readonly name = input<string | null>(null);
  readonly value = input<string | null>(null);
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  readonly change = output<LlCheckboxChange>();

  private readonly cvaDisabled = signal(false);
  protected readonly inputId = computed(() => `${this.id()}-input`);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly colorClass = computed(() => llColorClass(this.color()));

  private onChange: (value: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    // `indeterminate` is a property only; keep the native element in sync.
    effect(() => (this.native().nativeElement.indeterminate = this.indeterminate()));
  }

  toggle(): void {
    this.setChecked(!this.checked());
  }

  focus(options?: FocusOptions): void {
    this.native().nativeElement.focus(options);
  }

  writeValue(value: unknown): void {
    this.checked.set(!!value);
  }
  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.cvaDisabled.set(disabled);
  }

  protected onNativeChange(event: Event): void {
    event.stopPropagation();
    this.setChecked((event.target as HTMLInputElement).checked);
  }

  private setChecked(checked: boolean): void {
    this.indeterminate.set(false);
    this.checked.set(checked);
    this.onChange(checked);
    this.change.emit(new LlCheckboxChange(this, checked));
  }
}

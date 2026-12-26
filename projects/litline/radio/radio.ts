import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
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

export class LlRadioChange<T = unknown> {
  constructor(
    readonly source: LlRadioButton<T>,
    readonly value: T,
  ) {}
}

/**
 * Group of radio buttons bound to a single value.
 *
 *   <ll-radio-group formControlName="factor" aria-label="Second factor">
 *     <ll-radio-button value="totp">Authenticator app</ll-radio-button>
 *     <ll-radio-button value="passkey">Passkey</ll-radio-button>
 *   </ll-radio-group>
 */
@Directive({
  selector: 'll-radio-group',
  exportAs: 'llRadioGroup',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => LlRadioGroup), multi: true },
  ],
  host: {
    role: 'radiogroup',
    class: 'll-radio-group',
    '[class.ll-radio-group--horizontal]': 'orientation() === "horizontal"',
  },
})
export class LlRadioGroup<T = unknown> implements ControlValueAccessor {
  readonly value = model<T | null>(null);
  readonly name = input(inject(_IdGenerator).getId('ll-radio-group-'));
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly color = input<LlColor>('app');
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly change = output<LlRadioChange<T>>();

  private readonly cvaDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  private onChange: (value: T | null) => void = () => {};
  onTouched: () => void = () => {};

  select(radio: LlRadioButton<T>): void {
    this.value.set(radio.value());
    this.onChange(radio.value());
    this.change.emit(new LlRadioChange(radio, radio.value()));
  }

  writeValue(value: T | null): void {
    this.value.set(value);
  }
  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.cvaDisabled.set(disabled);
  }
}

/** Radio button. */
@Component({
  selector: 'll-radio-button',
  exportAs: 'llRadioButton',
  template: `
    <label class="ll-radio__container" [attr.for]="inputId()">
      <span class="ll-radio__ring">
        <input
          #native
          type="radio"
          class="ll-radio__input"
          [id]="inputId()"
          [name]="group?.name() ?? name()"
          [checked]="checked()"
          [disabled]="isDisabled()"
          [required]="group?.required() ?? false"
          [attr.aria-label]="ariaLabel()"
          [attr.aria-describedby]="ariaDescribedby()"
          (change)="onNativeChange($event)"
          (blur)="group?.onTouched()"
          (click)="$event.stopPropagation()"
        />
        <span class="ll-radio__spark"></span>
      </span>
      <span class="ll-radio__label"><ng-content /></span>
    </label>
  `,
  styleUrl: 'radio.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"ll-radio " + colorClass()',
    '[class.ll-radio--checked]': 'checked()',
    '[class.ll-radio--disabled]': 'isDisabled()',
    '[attr.id]': 'null',
  },
})
export class LlRadioButton<T = unknown> {
  protected readonly group = inject<LlRadioGroup<T>>(LlRadioGroup, { optional: true });
  private readonly native = viewChild.required<ElementRef<HTMLInputElement>>('native');

  readonly id = input(inject(_IdGenerator).getId('ll-radio-'));
  readonly value = input<T>(undefined as T);
  readonly name = input<string | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Standalone radios (without a group) can be checked directly. */
  readonly checkedInput = input(false, { alias: 'checked', transform: booleanAttribute });
  readonly color = input<LlColor | null>(null);
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });
  readonly change = output<LlRadioChange<T>>();

  protected readonly inputId = computed(() => `${this.id()}-input`);
  readonly checked = computed(() =>
    this.group ? this.group.value() === this.value() : this.checkedInput(),
  );
  protected readonly isDisabled = computed(() => this.disabled() || !!this.group?.isDisabled());
  protected readonly colorClass = computed(() =>
    llColorClass(this.color() ?? this.group?.color() ?? 'app'),
  );

  focus(options?: FocusOptions): void {
    this.native().nativeElement.focus(options);
  }

  protected onNativeChange(event: Event): void {
    event.stopPropagation();
    this.group?.select(this);
    this.change.emit(new LlRadioChange(this, this.value()));
  }
}

export const LL_RADIO = [LlRadioGroup, LlRadioButton] as const;

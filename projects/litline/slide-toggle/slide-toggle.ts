import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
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

export class LlSlideToggleChange {
  constructor(
    readonly source: LlSlideToggle,
    readonly checked: boolean,
  ) {}
}

/**
 * Switch for a setting that applies right away.
 *
 *   <ll-slide-toggle formControlName="notify">Tell me when it is done</ll-slide-toggle>
 */
@Component({
  selector: 'll-slide-toggle',
  exportAs: 'llSlideToggle',
  template: `
    <button
      #switch
      type="button"
      role="switch"
      class="ll-slide-toggle__switch"
      [id]="buttonId()"
      [disabled]="isDisabled()"
      [attr.aria-checked]="checked()"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabel() ? null : labelId()"
      [attr.aria-describedby]="ariaDescribedby()"
      (click)="toggle()"
      (blur)="onTouched()"
    >
      <span class="ll-slide-toggle__knob"></span>
    </button>
    <label class="ll-slide-toggle__label" [id]="labelId()" [attr.for]="buttonId()"
      ><ng-content
    /></label>
  `,
  styleUrl: 'slide-toggle.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => LlSlideToggle), multi: true },
  ],
  host: {
    '[class]': '"ll-slide-toggle " + colorClass()',
    '[class.ll-slide-toggle--checked]': 'checked()',
    '[class.ll-slide-toggle--disabled]': 'isDisabled()',
    '[class.ll-slide-toggle--before]': 'labelPosition() === "before"',
    '[attr.id]': 'null',
  },
})
export class LlSlideToggle implements ControlValueAccessor {
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('switch');

  readonly id = input(inject(_IdGenerator).getId('ll-slide-toggle-'));
  readonly checked = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly color = input<LlColor>('app');
  readonly labelPosition = input<'before' | 'after'>('after');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });
  readonly change = output<LlSlideToggleChange>();

  private readonly cvaDisabled = signal(false);
  protected readonly buttonId = computed(() => `${this.id()}-button`);
  protected readonly labelId = computed(() => `${this.id()}-label`);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly colorClass = computed(() => llColorClass(this.color()));

  private onChange: (value: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  toggle(): void {
    const checked = !this.checked();
    this.checked.set(checked);
    this.onChange(checked);
    this.change.emit(new LlSlideToggleChange(this, checked));
  }

  focus(options?: FocusOptions): void {
    this.button().nativeElement.focus(options);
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
}

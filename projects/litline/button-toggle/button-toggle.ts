import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export class LlButtonToggleChange<T = unknown> {
  constructor(
    readonly source: LlButtonToggle<T>,
    readonly value: T | T[] | null,
  ) {}
}

/**
 * Segmented row of buttons, single or multiple selection.
 *
 *   <ll-button-toggle-group [(value)]="range" aria-label="Range">
 *     <ll-button-toggle value="24h">24H</ll-button-toggle>
 *     <ll-button-toggle value="7d">7D</ll-button-toggle>
 *   </ll-button-toggle-group>
 */
@Component({
  selector: 'll-button-toggle-group',
  exportAs: 'llButtonToggleGroup',
  template: '<ng-content />',
  styleUrl: 'button-toggle.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => LlButtonToggleGroup), multi: true },
  ],
  host: {
    role: 'group',
    class: 'll-button-toggle-group',
    '[class.ll-button-toggle-group--vertical]': 'vertical()',
    '[attr.aria-disabled]': 'isDisabled()',
  },
})
export class LlButtonToggleGroup<T = unknown> implements ControlValueAccessor {
  /** Selected value; an array in `multiple` mode. */
  readonly value = model<T | T[] | null>(null);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly vertical = input(false, { transform: booleanAttribute });
  readonly change = output<LlButtonToggleChange<T>>();

  private readonly cvaDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  private onChange: (value: T | T[] | null) => void = () => {};
  onTouched: () => void = () => {};

  isSelected(value: T): boolean {
    const current = this.value();
    return this.multiple() ? Array.isArray(current) && current.includes(value) : current === value;
  }

  toggle(toggle: LlButtonToggle<T>): void {
    const value = toggle.value();
    let next: T | T[] | null;
    if (this.multiple()) {
      const current = Array.isArray(this.value()) ? (this.value() as T[]) : [];
      next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    } else {
      next = value;
    }
    this.value.set(next);
    this.onChange(next);
    this.change.emit(new LlButtonToggleChange(toggle, next));
  }

  writeValue(value: T | T[] | null): void {
    this.value.set(value);
  }
  registerOnChange(fn: (value: T | T[] | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.cvaDisabled.set(disabled);
  }
}

/** One button of a `ll-button-toggle-group`. */
@Component({
  selector: 'll-button-toggle',
  exportAs: 'llButtonToggle',
  template: `
    <button
      type="button"
      class="ll-button-toggle__button"
      [disabled]="isDisabled()"
      [attr.aria-pressed]="selected()"
      [attr.aria-label]="ariaLabel()"
      (click)="group.toggle(this)"
      (blur)="group.onTouched()"
    >
      <ng-content />
    </button>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-button-toggle',
    '[class.ll-button-toggle--selected]': 'selected()',
  },
})
export class LlButtonToggle<T = unknown> {
  protected readonly group = inject<LlButtonToggleGroup<T>>(LlButtonToggleGroup);
  readonly value = input<T>(undefined as T);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  readonly selected = computed(() => this.group.isSelected(this.value()));
  protected readonly isDisabled = computed(() => this.disabled() || this.group.isDisabled());
}

export const LL_BUTTON_TOGGLE = [LlButtonToggleGroup, LlButtonToggle] as const;

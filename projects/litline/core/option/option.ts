import { Highlightable, _IdGenerator } from '@angular/cdk/a11y';
import { ENTER, hasModifierKey, SPACE } from '@angular/cdk/keycodes';
import {
  AfterViewChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  InjectionToken,
  input,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';

/** Component that hosts options (select, autocomplete). */
export interface LlOptionParent {
  readonly multiple: boolean;
  /** Called whenever an option changes its selection. */
  optionSelectionChanged?(event: LlOptionSelectionChange): void;
}

export const LL_OPTION_PARENT = new InjectionToken<LlOptionParent>('LL_OPTION_PARENT');

/** Contract of an option group, provided by `LlOptgroup`. */
export interface LlOptgroupLike {
  readonly disabled: () => boolean;
}

export const LL_OPTGROUP = new InjectionToken<LlOptgroupLike>('LL_OPTGROUP');

export class LlOptionSelectionChange<T = unknown> {
  constructor(
    readonly source: LlOption<T>,
    readonly isUserInput = false,
  ) {}
}

/** Single choice inside a select or an autocomplete panel. */
@Component({
  selector: 'll-option',
  exportAs: 'llOption',
  template: `
    @if (multiple) {
      <span class="ll-option__check" aria-hidden="true"></span>
    }
    <span class="ll-option__text"><ng-content /></span>
    @if (!multiple && selected()) {
      <span class="ll-option__spark" aria-hidden="true"></span>
    }
  `,
  styleUrl: 'option.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'option',
    class: 'll-option',
    '[id]': 'id()',
    '[attr.aria-selected]': 'selected()',
    '[attr.aria-disabled]': 'disabled',
    '[class.ll-option--multiple]': 'multiple',
    '[class.ll-option--selected]': 'selected()',
    '[class.ll-option--active]': 'active()',
    '[class.ll-option--disabled]': 'disabled',
    '(click)': 'selectViaInteraction()',
    '(keydown)': 'handleKeydown($event)',
  },
})
export class LlOption<T = unknown> implements Highlightable, AfterViewChecked {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly parent = inject(LL_OPTION_PARENT, { optional: true });
  private readonly group = inject(LL_OPTGROUP, { optional: true });

  readonly value = input<T>(undefined as T);
  readonly id = input(inject(_IdGenerator).getId('ll-option-'));
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });

  /** Emits when the option is selected or deselected. */
  readonly selectionChange = output<LlOptionSelectionChange<T>>();

  readonly selected = signal(false);
  readonly active = signal(false);
  /** Rendered text of the option, kept in sync after every check. */
  readonly label = signal('');

  get multiple(): boolean {
    return !!this.parent?.multiple;
  }

  get disabled(): boolean {
    return this.disabledInput() || !!this.group?.disabled();
  }

  /** Text shown for the option, used by triggers and typeahead. */
  get viewValue(): string {
    return this.label() || this.readLabel();
  }

  getLabel(): string {
    return this.viewValue;
  }

  ngAfterViewChecked(): void {
    const label = this.readLabel();
    if (label !== this.label()) this.label.set(label);
  }

  private readLabel(): string {
    return (this.element.nativeElement.querySelector('.ll-option__text')?.textContent ?? '').trim();
  }

  select(emit = true): void {
    if (!this.selected()) {
      this.selected.set(true);
      if (emit) this.emitChange(false);
    }
  }

  deselect(emit = true): void {
    if (this.selected()) {
      this.selected.set(false);
      if (emit) this.emitChange(false);
    }
  }

  setActiveStyles(): void {
    this.active.set(true);
  }

  setInactiveStyles(): void {
    this.active.set(false);
  }

  focus(): void {
    this.element.nativeElement.focus();
  }

  scrollIntoView(): void {
    this.element.nativeElement.scrollIntoView?.({ block: 'nearest' });
  }

  hostElement(): HTMLElement {
    return this.element.nativeElement;
  }

  /** Selects (or toggles, in multiple mode) the option as if the user picked it. */
  selectViaInteraction(): void {
    if (this.disabled) return;
    this.selected.set(this.multiple ? !this.selected() : true);
    this.emitChange(true);
  }

  private emitChange(isUserInput: boolean): void {
    const event = new LlOptionSelectionChange<T>(this, isUserInput);
    this.selectionChange.emit(event);
    this.parent?.optionSelectionChanged?.(event as LlOptionSelectionChange);
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if ((event.keyCode === ENTER || event.keyCode === SPACE) && !hasModifierKey(event)) {
      this.selectViaInteraction();
      event.preventDefault();
    }
  }
}

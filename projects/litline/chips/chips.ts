import { _IdGenerator } from '@angular/cdk/a11y';
import { BACKSPACE, COMMA, DELETE, ENTER, LEFT_ARROW, RIGHT_ARROW } from '@angular/cdk/keycodes';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { LlColor, llColorClass, LlIntl } from '@litline/design/core';
import { LL_FORM_FIELD, LlFormFieldControl } from '@litline/design/form-field';
import { LlIcon } from '@litline/design/icon';

/**
 * Compact label for filters and entered values.
 *
 *   <ll-chip>FIDO2</ll-chip>
 *   <ll-chip color="info" removable (removed)="drop(key)">{{ key.name }}</ll-chip>
 */
@Component({
  selector: 'll-chip',
  exportAs: 'llChip',
  imports: [LlIcon],
  template: `
    <ng-content select="ll-icon, [llChipAvatar]" />
    <span class="ll-chip__label"><ng-content /></span>
    @if (removable()) {
      <button
        type="button"
        class="ll-chip__remove"
        tabindex="-1"
        [disabled]="disabled()"
        [attr.aria-label]="intl.removeChip + ' ' + label()"
        (click)="remove($event)"
      >
        <ll-icon [size]="14">close</ll-icon>
      </button>
    }
  `,
  styleUrl: 'chips.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'role',
    '[class]': '"ll-chip " + colorClass()',
    '[class.ll-chip--colored]': '!!color()',
    '[class.ll-chip--disabled]': 'disabled()',
    '[attr.tabindex]': 'removable() && !disabled() ? -1 : null',
    '[attr.aria-disabled]': 'disabled() || null',
    '(keydown)': 'onKeydown($event)',
  },
})
export class LlChip<T = unknown> {
  // Only a set is a list: a grid also holds an input, which a list may not.
  protected readonly role = inject(LlChipSet, { optional: true }) ? 'listitem' : null;
  protected readonly intl = inject(LlIntl);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly value = input<T>(undefined as T);
  readonly color = input<LlColor | null>(null);
  readonly removable = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Emits when the user removes the chip (button, Backspace or Delete). */
  readonly removed = output<LlChip<T>>();

  protected readonly colorClass = computed(() => llColorClass(this.color()));

  label(): string {
    return this.element.nativeElement.querySelector('.ll-chip__label')?.textContent?.trim() ?? '';
  }

  focus(): void {
    this.element.nativeElement.focus();
  }

  hostElement(): HTMLElement {
    return this.element.nativeElement;
  }

  remove(event?: Event): void {
    event?.stopPropagation();
    if (this.removable() && !this.disabled()) this.removed.emit(this);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.keyCode === BACKSPACE || event.keyCode === DELETE) {
      event.preventDefault();
      this.remove();
    }
  }
}

/** Row of chips. Arrow keys move between removable chips. */
@Component({
  selector: 'll-chip-set',
  exportAs: 'llChipSet',
  template: '<ng-content />',
  styleUrl: 'chips.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'list', class: 'll-chip-set', '(keydown)': 'onKeydown($event)' },
})
export class LlChipSet {
  readonly chips = contentChildren(LlChip, { descendants: true });

  protected onKeydown(event: KeyboardEvent): void {
    const chips = this.chips().filter((chip) => !chip.disabled());
    const index = chips.findIndex((chip) => chip.hostElement() === document.activeElement);
    if (index === -1) return;
    if (event.keyCode === LEFT_ARROW && index > 0) chips[index - 1].focus();
    if (event.keyCode === RIGHT_ARROW && index < chips.length - 1) chips[index + 1].focus();
  }
}

export interface LlChipInputEvent {
  /** Trimmed text that was entered. */
  value: string;
  input: HTMLInputElement;
  /** Empties the input. */
  clear(): void;
}

/**
 * Chips plus a text input, as one form-field control.
 *
 *   <ll-form-field>
 *     <ll-label>Allowed origins</ll-label>
 *     <ll-chip-grid #grid>
 *       @for (o of origins(); track o) { <ll-chip removable (removed)="remove(o)">{{ o }}</ll-chip> }
 *       <input [llChipInputFor]="grid" (chipTokenEnd)="add($event)" placeholder="Add origin…" />
 *     </ll-chip-grid>
 *   </ll-form-field>
 */
@Component({
  selector: 'll-chip-grid',
  exportAs: 'llChipGrid',
  template: '<ng-content />',
  styleUrl: 'chips.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: LlFormFieldControl, useExisting: LlChipGrid }],
  host: {
    role: 'group',
    class: 'll-chip-set ll-chip-grid',
    '[attr.aria-labelledby]': 'labelledBy',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'onFocusOut($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class LlChipGrid extends LlChipSet implements LlFormFieldControl {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly labelledBy = inject(LL_FORM_FIELD, { optional: true })?.labelId ?? null;

  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly requiredInput = input(false, { alias: 'required', transform: booleanAttribute });
  /** Shows the field in error state, e.g. when a required list is empty. */
  readonly errorStateInput = input(false, { alias: 'errorState', transform: booleanAttribute });

  readonly focused = signal(false);
  readonly chipInput = signal<LlChipInput | null>(null);
  readonly ngControl = null;
  readonly labelable = true;
  readonly id = computed(() => this.chipInput()?.id() ?? '');
  readonly disabled = this.disabledInput;
  readonly required = this.requiredInput;
  readonly errorState = this.errorStateInput;
  readonly empty = computed(() => !this.chips().length && !this.chipInput()?.text());
  readonly describedBy = signal('');

  setDescribedByIds(ids: string[]): void {
    this.describedBy.set(ids.join(' '));
  }

  onContainerClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.ll-chip')) this.chipInput()?.focus();
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.element.nativeElement.contains(event.relatedTarget as Node)) this.focused.set(false);
  }

  protected override onKeydown(event: KeyboardEvent): void {
    const chips = this.chips().filter((chip) => !chip.disabled());
    const index = chips.findIndex((chip) => chip.hostElement() === document.activeElement);
    if (index !== -1 && event.keyCode === RIGHT_ARROW && index === chips.length - 1) {
      this.chipInput()?.focus();
      return;
    }
    super.onKeydown(event);
  }

  /** Focuses the last chip, used by the input on Backspace. */
  focusLastChip(): void {
    this.chips()
      .filter((chip) => !chip.disabled())
      .at(-1)
      ?.focus();
  }
}

/** Text input that turns its value into chips on Enter (or other separator keys). */
@Directive({
  selector: 'input[llChipInputFor]',
  exportAs: 'llChipInput',
  host: {
    class: 'll-chip-input ll-input',
    '[id]': 'id()',
    '[disabled]': 'grid().disabled()',
    '[attr.aria-describedby]': 'grid().describedBy() || null',
    '(keydown)': 'onKeydown($event)',
    '(blur)': 'onBlur()',
    '(input)': 'text.set($any($event.target).value)',
  },
})
export class LlChipInput {
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef);

  readonly grid = input.required<LlChipGrid>({ alias: 'llChipInputFor' });
  readonly id = input(inject(_IdGenerator).getId('ll-chip-input-'));
  /** Key codes that end a token. */
  readonly separatorKeyCodes = input<readonly number[]>([ENTER, COMMA]);
  /** Also ends the token when the input loses focus. */
  readonly addOnBlur = input(false, { transform: booleanAttribute });
  readonly chipTokenEnd = output<LlChipInputEvent>();
  readonly text = signal('');

  constructor() {
    effect(() => this.grid().chipInput.set(this));
  }

  focus(): void {
    this.element.nativeElement.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const input = this.element.nativeElement;
    if (event.keyCode === BACKSPACE && !input.value) {
      event.preventDefault();
      this.grid().focusLastChip();
    } else if (event.keyCode === LEFT_ARROW && input.selectionStart === 0 && !input.value) {
      this.grid().focusLastChip();
    } else if (this.separatorKeyCodes().includes(event.keyCode)) {
      event.preventDefault();
      this.emitToken();
    }
  }

  protected onBlur(): void {
    if (this.addOnBlur()) this.emitToken();
  }

  private emitToken(): void {
    const input = this.element.nativeElement;
    const value = input.value.trim();
    if (!value) return;
    this.chipTokenEnd.emit({
      value,
      input,
      clear: () => {
        input.value = '';
        this.text.set('');
      },
    });
  }
}

export const LL_CHIPS = [LlChip, LlChipSet, LlChipGrid, LlChipInput] as const;

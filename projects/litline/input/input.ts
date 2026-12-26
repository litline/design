import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  computed,
  Directive,
  DoCheck,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import { injectControlStateTracker, LlErrorStateMatcher } from '@litline/design/core';
import { LL_FORM_FIELD, LlFormFieldControl } from '@litline/design/form-field';

/**
 * Native `<input>` / `<textarea>` styled to sit in a field. Put it inside `<ll-form-field>`.
 *
 *   <input llInput formControlName="email" type="email" />
 *   <input llInput mono type="password" />
 */
@Directive({
  selector: 'input[llInput], textarea[llInput]',
  exportAs: 'llInput',
  providers: [{ provide: LlFormFieldControl, useExisting: LlInput }],
  host: {
    class: 'll-input',
    '[class.ll-input--mono]': 'mono()',
    '[class.ll-input--standalone]': '!inFormField',
    '[id]': 'id()',
    '[attr.aria-invalid]': 'errorState() ? "true" : null',
    '[attr.aria-describedby]': 'describedBy() || null',
    '(focus)': 'focused.set(true)',
    '(blur)': 'focused.set(false)',
    '(input)': 'syncValue()',
  },
})
export class LlInput implements LlFormFieldControl, DoCheck {
  private readonly element = inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef);
  protected readonly inFormField = !!inject(LL_FORM_FIELD, { optional: true });
  readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly tracker = injectControlStateTracker(this.ngControl);

  readonly id = input(inject(_IdGenerator).getId('ll-input-'));
  /** Monospace, tabular digits: secrets, codes, identifiers. */
  readonly mono = input(false, { transform: booleanAttribute });
  /** Overrides when the control shows its error state. */
  readonly errorStateMatcher = input<LlErrorStateMatcher | null>(null);

  readonly focused = signal(false);
  private readonly value = signal('');
  private readonly nativeDisabled = signal(false);
  private readonly nativeRequired = signal(false);
  private readonly describedByIds = signal<string[]>([]);

  readonly empty = computed(() => !this.value());
  readonly errorState = this.tracker.errorState;
  readonly disabled = computed(() => this.nativeDisabled() || this.tracker.disabled());
  readonly required = computed(() => this.nativeRequired() || this.tracker.required());
  readonly labelable = true;
  protected readonly describedBy = computed(() => this.describedByIds().join(' '));

  ngDoCheck(): void {
    this.tracker.matcher = this.errorStateMatcher();
    this.tracker.update();
    const el = this.element.nativeElement;
    this.nativeDisabled.set(el.disabled);
    this.nativeRequired.set(el.required);
    this.syncValue();
  }

  setDescribedByIds(ids: string[]): void {
    this.describedByIds.set(ids);
  }

  onContainerClick(event: MouseEvent): void {
    if (event.target !== this.element.nativeElement && !this.disabled()) this.focus();
  }

  focus(options?: FocusOptions): void {
    this.element.nativeElement.focus(options);
  }

  protected syncValue(): void {
    const el = this.element.nativeElement;
    // Inputs with unparsable content (e.g. half-typed dates) report an empty value but aren't empty.
    const badInput = (el as HTMLInputElement).validity?.badInput;
    this.value.set(el.value || (badInput ? ' ' : ''));
  }
}

import { _IdGenerator } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { LlIntl } from '@litline/design/core';
import { LL_FORM_FIELD, LlFormFieldControl, LlFormFieldRef } from './form-field-control';

/** Label of a field. */
@Directive({ selector: 'll-label', host: { class: 'll-label' } })
export class LlLabel {}

/** Helper text under the field. */
@Directive({
  selector: 'll-hint',
  host: {
    class: 'll-hint',
    '[id]': 'id()',
    '[class.ll-hint--end]': 'align() === "end"',
  },
})
export class LlHint {
  readonly id = input(inject(_IdGenerator).getId('ll-hint-'));
  readonly align = input<'start' | 'end'>('start');
}

/** Error message, shown instead of the hints while the control is in error state. */
@Directive({
  selector: 'll-error',
  host: { class: 'll-error', '[id]': 'id()', 'aria-atomic': 'true' },
})
export class LlError {
  readonly id = input(inject(_IdGenerator).getId('ll-error-'));
}

/**
 * Labelled field with hints and errors around a control (`llInput`, select, chips, OTP…).
 *
 *   <ll-form-field>
 *     <ll-label>Email</ll-label>
 *     <a llLabelAside href="/recovery">Reset password</a>
 *     <ll-icon llPrefix>mail</ll-icon>
 *     <input llInput type="email" formControlName="email" />
 *     <button llFieldAction llPasswordToggle [for]="pwd"></button>
 *     <ll-hint>We never share it.</ll-hint>
 *     <ll-error>Enter a valid email.</ll-error>
 *   </ll-form-field>
 *
 * Slots: `llPrefix` / `llSuffix` sit inside the field, `llFieldAction` buttons sit next to it,
 * `llLabelAside` sits on the label row.
 */
@Component({
  selector: 'll-form-field',
  exportAs: 'llFormField',
  template: `
    <div class="ll-form-field__header" [hidden]="!label()">
      @if (control().labelable) {
        <label class="ll-form-field__label" [id]="labelId" [attr.for]="control().id()">
          <ng-container *ngTemplateOutlet="labelContent" />
        </label>
      } @else {
        <span class="ll-form-field__label" [id]="labelId" (click)="focusControl($event)">
          <ng-container *ngTemplateOutlet="labelContent" />
        </span>
      }
      <ng-content select="[llLabelAside]" />
    </div>
    <ng-template #labelContent>
      <ng-content select="ll-label" />
      @if (control().required() && !hideRequiredMarker()) {
        <span class="ll-form-field__required" aria-hidden="true">*</span>
      }
    </ng-template>
    <div class="ll-form-field__row">
      <div class="ll-form-field__box" #box (click)="control().onContainerClick($event)">
        <ng-content select="[llPrefix]" />
        <div class="ll-form-field__infix"><ng-content /></div>
        <ng-content select="[llSuffix]" />
      </div>
      <ng-content select="[llFieldAction]" />
    </div>
    <div class="ll-form-field__subscript" [hidden]="!hasSubscript()">
      <div class="ll-form-field__errors" [hidden]="!control().errorState()">
        <ng-content select="ll-error" />
      </div>
      <div class="ll-form-field__hints" [hidden]="control().errorState()">
        <ng-content select="ll-hint" />
      </div>
    </div>
  `,
  imports: [NgTemplateOutlet],
  styleUrl: 'form-field.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: LL_FORM_FIELD, useExisting: LlFormField }],
  host: {
    class: 'll-form-field',
    '[class.ll-form-field--focused]': 'control().focused()',
    '[class.ll-form-field--invalid]': 'control().errorState()',
    '[class.ll-form-field--disabled]': 'control().disabled()',
    '[class.ll-form-field--bare]': 'control().bare',
  },
})
export class LlFormField implements LlFormFieldRef {
  protected readonly intl = inject(LlIntl);
  readonly labelId = inject(_IdGenerator).getId('ll-label-');

  /** Hides the `*` added to required fields. */
  readonly hideRequiredMarker = input(false);

  protected readonly control = contentChild.required(LlFormFieldControl);
  protected readonly label = contentChild(LlLabel);
  private readonly hints = contentChildren(LlHint, { descendants: true });
  private readonly errors = contentChildren(LlError, { descendants: true });
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');

  protected readonly hasSubscript = computed(() => this.hints().length + this.errors().length > 0);

  constructor() {
    effect(() => {
      const source = this.control().errorState() ? this.errors() : this.hints();
      this.control().setDescribedByIds(source.map((item) => item.id()));
    });
  }

  connectionElement(): ElementRef<HTMLElement> {
    return this.box();
  }

  protected focusControl(event: MouseEvent): void {
    this.control().onContainerClick(event);
  }
}

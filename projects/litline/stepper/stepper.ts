import {
  CdkStep,
  CdkStepHeader,
  CdkStepLabel,
  CdkStepper,
  CdkStepperNext,
  CdkStepperPrevious,
  StepState,
} from '@angular/cdk/stepper';
import { NgTemplateOutlet } from '@angular/common';
import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ContentChildren,
  Directive,
  inject,
  input,
  QueryList,
  ViewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';

/** Custom label: `<ng-template llStepLabel>Passkey</ng-template>`. */
@Directive({ selector: '[llStepLabel]' })
export class LlStepLabel extends CdkStepLabel {}

/** One step. Supports `stepControl`, `optional`, `editable`, `completed`, `hasError` like Material. */
@Component({
  selector: 'll-step',
  exportAs: 'llStep',
  template: '<ng-template><ng-content /></ng-template>',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: CdkStep, useExisting: LlStep }],
  host: { hidden: '' },
})
export class LlStep extends CdkStep {
  @ContentChild(LlStepLabel) override stepLabel: LlStepLabel = undefined!;
}

/** Focusable step header, used by the stepper's keyboard handling. */
@Directive({ selector: '[llStepHeader]', host: { class: 'll-step-header' } })
export class LlStepHeader extends CdkStepHeader {}

/**
 * Wizard with one segment per step, lit as you advance.
 *
 *   <ll-stepper linear label="New account">
 *     <ll-step [stepControl]="account" label="Account details">…<button ll-button llStepperNext>Next</button></ll-step>
 *     <ll-step label="Passkey">…</ll-step>
 *   </ll-stepper>
 */
@Component({
  selector: 'll-stepper',
  exportAs: 'llStepper',
  imports: [NgTemplateOutlet, LlStepHeader, LlIcon],
  template: `
    <div class="ll-stepper__readout">
      <span class="ll-stepper__position">
        {{ label() ? label() + ' · ' : '' }}{{ intl.stepPosition(selectedIndex, steps.length) }}
      </span>
    </div>
    <div
      class="ll-stepper__track"
      role="tablist"
      [attr.aria-orientation]="orientation"
      [attr.aria-label]="ariaLabel() || label() || null"
      [style.grid-template-columns]="
        orientation === 'horizontal' ? 'repeat(' + steps.length + ', minmax(0, 1fr))' : null
      "
    >
      @for (step of steps; track step) {
        <div
          llStepHeader
          role="tab"
          [id]="_getStepLabelId($index)"
          [class]="'ll-step-header--' + stepState(step)"
          [class.ll-step-header--selected]="step.isSelected()"
          [tabIndex]="_getFocusIndex() === $index ? 0 : -1"
          [attr.aria-posinset]="$index + 1"
          [attr.aria-setsize]="steps.length"
          [attr.aria-selected]="step.isSelected()"
          [attr.aria-controls]="_getStepContentId($index)"
          [attr.aria-label]="step.ariaLabel || null"
          [attr.aria-labelledby]="
            !step.ariaLabel && step.ariaLabelledby ? step.ariaLabelledby : null
          "
          [attr.aria-disabled]="step.isNavigable() ? null : true"
          (click)="step.select()"
          (keydown)="_onKeydown($event)"
        >
          <span class="ll-step-header__segment" aria-hidden="true"></span>
          <span class="ll-step-header__text">
            <span class="ll-step-header__index">
              @switch (stepState(step)) {
                @case ('error') {
                  <ll-icon [size]="14">error</ll-icon>
                }
                @case ('done') {
                  <ll-icon [size]="14">check</ll-icon>
                }
                @case ('edit') {
                  <ll-icon [size]="14">check</ll-icon>
                }
                @default {
                  {{ $index + 1 }}
                }
              }
            </span>
            <span class="ll-step-header__label">
              @if (step.stepLabel) {
                <ng-container [ngTemplateOutlet]="step.stepLabel.template" />
              } @else {
                {{ step.label }}
              }
              @if (step.optional) {
                <span class="ll-step-header__optional">{{ intl.stepOptional }}</span>
              }
              @if (stepState(step) === 'error' && step.errorMessage) {
                <span class="ll-step-header__error">{{ step.errorMessage }}</span>
              }
            </span>
          </span>
        </div>
      }
    </div>
    @for (step of steps; track step) {
      <div
        class="ll-stepper__content"
        role="tabpanel"
        [id]="_getStepContentId($index)"
        [attr.aria-labelledby]="_getStepLabelId($index)"
        [hidden]="selectedIndex !== $index"
      >
        @if (selectedIndex === $index) {
          <ng-container [ngTemplateOutlet]="step.content" />
        }
      </div>
    }
  `,
  styleUrl: 'stepper.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: CdkStepper, useExisting: LlStepper }],
  host: {
    class: 'll-stepper',
    '[class.ll-stepper--vertical]': 'orientation === "vertical"',
  },
})
export class LlStepper extends CdkStepper implements AfterContentInit {
  protected readonly intl = inject(LlIntl);

  @ContentChildren(LlStep, { descendants: true }) override _steps: QueryList<LlStep> = undefined!;
  @ViewChildren(LlStepHeader) override _stepHeader: QueryList<CdkStepHeader> = undefined!;
  override readonly steps = new QueryList<LlStep>();

  /** Shown before the step position, e.g. `New account`. */
  readonly label = input('');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  protected stepState(step: CdkStep): StepState {
    return step.indicatorType() as StepState;
  }
}

/** Moves to the next step: `<button ll-button llStepperNext>Next</button>`. */
@Directive({ selector: 'button[llStepperNext]' })
export class LlStepperNext extends CdkStepperNext {}

/** Moves to the previous step. */
@Directive({ selector: 'button[llStepperPrevious]' })
export class LlStepperPrevious extends CdkStepperPrevious {}

export const LL_STEPPER = [
  LlStepper,
  LlStep,
  LlStepLabel,
  LlStepperNext,
  LlStepperPrevious,
] as const;

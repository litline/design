import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlButton } from '@litline/design/button';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlInput } from '@litline/design/input';
import { LL_STEPPER, LlStepper, LlStep } from '@litline/design/stepper';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Stepper',
  component: LlStepper,
  subcomponents: { LlStep },
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule, ...LL_STEPPER, ...LL_FORM_FIELD_DIRECTIVES, LlInput, LlButton],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Wizard with one segment per step, built on `@angular/cdk/stepper` (same API as `mat-stepper`: `linear`, ' +
          '`stepControl`, `optional`, `editable`). Import `LL_STEPPER` from `@litline/design/stepper`.',
      },
    },
  },
});

export const Linear = meta.story({
  render: () => ({
    props: {
      account: new FormGroup({ name: new FormControl('', Validators.required) }),
      email: new FormGroup({ email: new FormControl('', [Validators.required, Validators.email]) }),
    },
    template: `
      <ll-stepper linear label="New account" style="max-width: 520px">
        <ll-step [stepControl]="account" label="Account">
          <form [formGroup]="account" class="ll-story-stack" style="padding-top: 16px">
            <ll-form-field>
              <ll-label>Name</ll-label>
              <input llInput formControlName="name" />
              <ll-error>Required.</ll-error>
            </ll-form-field>
            <div class="ll-story-row"><button ll-button="filled" llStepperNext>Continue</button></div>
          </form>
        </ll-step>
        <ll-step [stepControl]="email" label="Email">
          <form [formGroup]="email" class="ll-story-stack" style="padding-top: 16px">
            <ll-form-field>
              <ll-label>Work email</ll-label>
              <input llInput type="email" formControlName="email" />
              <ll-error>Enter a valid email.</ll-error>
            </ll-form-field>
            <div class="ll-story-row">
              <button ll-button llStepperPrevious>Back</button>
              <button ll-button="filled" llStepperNext>Continue</button>
            </div>
          </form>
        </ll-step>
        <ll-step label="Passkey" optional>
          <p>Register a passkey now or later from settings.</p>
          <div class="ll-story-row"><button ll-button llStepperPrevious>Back</button></div>
        </ll-step>
      </ll-stepper>`,
  }),
});

export const Vertical = meta.story({
  render: () => ({
    template: `
      <ll-stepper orientation="vertical" style="max-width: 420px">
        <ll-step label="Verify email"><p>Code sent.</p><button ll-button llStepperNext>Next</button></ll-step>
        <ll-step label="Set password"><p>12+ characters.</p><button ll-button llStepperNext>Next</button></ll-step>
        <ll-step label="Done"><p>All set.</p></ll-step>
      </ll-stepper>`,
  }),
});

import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlOtpInput } from '@litline/design/otp-input';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/OTP input',
  component: LlOtpInput,
  decorators: [
    moduleMetadata({ imports: [ReactiveFormsModule, LlOtpInput, ...LL_FORM_FIELD_DIRECTIVES] }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'One-time code counter: digit cells in groups. Handles typing, paste, ' +
          'arrows, backspace and SMS autofill. Import from `@litline/design/otp-input`.',
      },
    },
  },
});

export const InFormField = meta.story({
  name: 'In a form field',
  render: () => ({
    props: { code: new FormControl('', [Validators.required, Validators.minLength(6)]), done: '' },
    template: `
      <ll-form-field style="max-width: 420px">
        <ll-label>Verification code</ll-label>
        <ll-otp-input [formControl]="code" (completed)="done = $event" />
        <ll-hint>Six digits from your authenticator app.</ll-hint>
        <ll-error>Enter all six digits.</ll-error>
      </ll-form-field>
      <p class="ll-code-sm">value: {{ code.value }} · completed: {{ done }}</p>`,
  }),
});

export const Alphanumeric = meta.story({
  render: () => ({
    template: `
      <ll-form-field style="max-width: 520px">
        <ll-label>Recovery code</ll-label>
        <ll-otp-input mode="alphanumeric" [length]="8" [groupSize]="4" />
      </ll-form-field>`,
  }),
});

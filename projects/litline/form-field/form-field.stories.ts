import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlButton } from '@litline/design/button';
import { LlCopyButton } from '@litline/design/clipboard';
import { LlOption } from '@litline/design/core';
import { LL_FORM_FIELD_DIRECTIVES, LlFormField } from '@litline/design/form-field';
import { LlIcon } from '@litline/design/icon';
import { LlInput, LlPasswordToggle } from '@litline/design/input';
import { LlSelect } from '@litline/design/select';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Form field',
  component: LlFormField,
  subcomponents: { LlInput, LlPasswordToggle, LlCopyButton },
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        ...LL_FORM_FIELD_DIRECTIVES,
        LlInput,
        LlPasswordToggle,
        LlCopyButton,
        LlButton,
        LlIcon,
        LlSelect,
        LlOption,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Labelled box around a control: `llInput`, `ll-select`, `ll-chip-grid`, `ll-otp-input`… ' +
          'Slots: `llPrefix`/`llSuffix` (inside the box), `llFieldAction` (buttons beside it), ' +
          '`llLabelAside` (label row). Import from `@litline/design/form-field`.',
      },
    },
  },
});

export const TextInput = meta.story({
  name: 'Text input',
  render: () => ({
    props: { email: new FormControl('marta@example.com', [Validators.required, Validators.email]) },
    template: `
      <ll-form-field style="max-width: 420px">
        <ll-label>Email</ll-label>
        <input llInput type="email" [formControl]="email" placeholder="you@example.com" />
        <ll-hint>Used to sign in on every device.</ll-hint>
        <ll-error>Enter a valid email address.</ll-error>
      </ll-form-field>`,
  }),
});

export const Password = meta.story({
  name: 'Password with buttons',
  render: () => ({
    props: { seed: 'JBSWY3DPEHPK3PXP' },
    template: `
      <div class="ll-story-stack" style="max-width: 420px">
        <ll-form-field>
          <ll-label>Password</ll-label>
          <a llLabelAside href="#">Reset password</a>
          <input llInput mono type="password" value="light-from-above" #pass />
          <button llPasswordToggle llFieldAction [for]="pass"></button>
        </ll-form-field>
        <ll-form-field>
          <ll-label>Base32 seed key</ll-label>
          <input llInput mono type="password" readonly [value]="seed" #secret />
          <button llPasswordToggle llFieldAction [for]="secret"></button>
          <button llFieldAction [llCopyButton]="seed"></button>
        </ll-form-field>
      </div>`,
  }),
});

export const PrefixSuffix = meta.story({
  name: 'Prefix & suffix',
  render: () => ({
    template: `
      <div class="ll-story-stack" style="max-width: 420px">
        <ll-form-field>
          <ll-label>Search files</ll-label>
          <ll-icon llPrefix>search</ll-icon>
          <input llInput placeholder="Name, tag or camera" />
          <span llSuffix class="ll-caption">⌘K</span>
        </ll-form-field>
        <ll-form-field>
          <ll-label>Notes</ll-label>
          <textarea llInput rows="3" placeholder="Anything worth remembering…"></textarea>
        </ll-form-field>
      </div>`,
  }),
});

export const States = meta.story({
  render: () => ({
    props: {
      required: (() => {
        const c = new FormControl('', Validators.required);
        c.markAsTouched();
        return c;
      })(),
      disabled: new FormControl({ value: 'Tokyo', disabled: true }),
    },
    template: `
      <div class="ll-story-stack" style="max-width: 420px">
        <ll-form-field>
          <ll-label>Work email</ll-label>
          <input llInput [formControl]="required" />
          <ll-error>This field is required.</ll-error>
        </ll-form-field>
        <ll-form-field>
          <ll-label>Node</ll-label>
          <input llInput [formControl]="disabled" />
        </ll-form-field>
      </div>`,
  }),
});

export const WithSelect = meta.story({
  name: 'With select',
  render: () => ({
    props: { region: new FormControl('osa') },
    template: `
      <ll-form-field style="max-width: 420px">
        <ll-label>Region</ll-label>
        <ll-select [formControl]="region" placeholder="Choose a node">
          <ll-option value="tyo">Tokyo</ll-option>
          <ll-option value="osa">Osaka</ll-option>
          <ll-option value="kyo">Kyoto</ll-option>
          <ll-option value="off" disabled>Sapporo · offline</ll-option>
        </ll-select>
      </ll-form-field>
      <p class="ll-code-sm">value: {{ region.value }}</p>`,
  }),
});

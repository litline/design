import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlButtonToggle, LlButtonToggleGroup } from '@litline/design/button-toggle';
import { LlCheckbox } from '@litline/design/checkbox';
import { LlRadioButton, LlRadioGroup } from '@litline/design/radio';
import { LlSlideToggle } from '@litline/design/slide-toggle';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Selection controls',
  component: LlCheckbox,
  subcomponents: {
    LlRadioGroup,
    LlRadioButton,
    LlSlideToggle,
    LlButtonToggleGroup,
    LlButtonToggle,
  },
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        LlCheckbox,
        LlRadioGroup,
        LlRadioButton,
        LlSlideToggle,
        LlButtonToggleGroup,
        LlButtonToggle,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Checkbox, radio, slide toggle and button toggle. All work with reactive and template forms. ' +
          'Entry points: `checkbox`, `radio`, `slide-toggle`, `button-toggle`.',
      },
    },
  },
});

export const Checkboxes = meta.story({
  render: () => ({
    props: { remember: new FormControl(true) },
    template: `
      <div class="ll-story-stack">
        <ll-checkbox [formControl]="remember">Remember this device for 30 days</ll-checkbox>
        <ll-checkbox [indeterminate]="true">Some scopes granted</ll-checkbox>
        <ll-checkbox color="info" [checked]="true">Use passkey by default</ll-checkbox>
        <ll-checkbox disabled>Disabled</ll-checkbox>
        <ll-checkbox labelPosition="before">Label before</ll-checkbox>
        <span class="ll-code-sm">remember: {{ remember.value }}</span>
      </div>`,
  }),
});

export const Radios = meta.story({
  render: () => ({
    props: { method: new FormControl('totp') },
    template: `
      <div class="ll-story-stack">
        <ll-radio-group [formControl]="method" aria-label="Second factor">
          <ll-radio-button value="totp">Authenticator app (TOTP)</ll-radio-button>
          <ll-radio-button value="passkey">Passkey</ll-radio-button>
          <ll-radio-button value="sms" disabled>SMS (disabled by policy)</ll-radio-button>
        </ll-radio-group>
        <ll-radio-group orientation="horizontal" color="info" aria-label="Region" value="jp">
          <ll-radio-button value="jp">JP</ll-radio-button>
          <ll-radio-button value="eu">EU</ll-radio-button>
          <ll-radio-button value="us">US</ll-radio-button>
        </ll-radio-group>
        <span class="ll-code-sm">method: {{ method.value }}</span>
      </div>`,
  }),
});

export const SlideToggles = meta.story({
  name: 'Slide toggles',
  render: () => ({
    template: `
      <div class="ll-story-stack">
        <ll-slide-toggle [checked]="true">Require passkey for admin actions</ll-slide-toggle>
        <ll-slide-toggle color="info">Notify on new sign-in</ll-slide-toggle>
        <ll-slide-toggle disabled>Disabled</ll-slide-toggle>
      </div>`,
  }),
});

export const ButtonToggles = meta.story({
  name: 'Button toggles',
  render: () => ({
    props: { scheme: new FormControl('system'), days: new FormControl(['mon', 'wed']) },
    template: `
      <div class="ll-story-stack">
        <ll-button-toggle-group [formControl]="scheme" aria-label="Color scheme">
          <ll-button-toggle value="light">Light</ll-button-toggle>
          <ll-button-toggle value="dark">Dark</ll-button-toggle>
          <ll-button-toggle value="system">System</ll-button-toggle>
        </ll-button-toggle-group>
        <ll-button-toggle-group multiple [formControl]="days" aria-label="Days">
          @for (d of ['mon', 'tue', 'wed', 'thu', 'fri']; track d) {
            <ll-button-toggle [value]="d">{{ d }}</ll-button-toggle>
          }
        </ll-button-toggle-group>
        <span class="ll-code-sm">scheme: {{ scheme.value }} · days: {{ days.value }}</span>
      </div>`,
  }),
});

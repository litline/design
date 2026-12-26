import { moduleMetadata } from '@storybook/angular-vite';
import { LlAlert } from '@litline/design/alert';
import { LlButton } from '@litline/design/button';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Alert',
  component: LlAlert,
  decorators: [moduleMetadata({ imports: [LlAlert, LlButton] })],
  args: { color: 'info', heading: 'Passkey ready', dismissible: false },
  argTypes: {
    color: {
      control: 'select',
      options: ['app', 'info', 'warning', 'success', 'error', 'neutral'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Inline banner. `error` and `warning` use `role="alert"`, the rest `role="status"`. ' +
          'Import from `@litline/design/alert`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<ll-alert [color]="color" [heading]="heading" [dismissible]="dismissible" style="max-width: 520px">
      This device can sign in without a password.</ll-alert>`,
  }),
});

export const Colors = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-stack" style="max-width: 520px">
        <ll-alert color="app" heading="Identity verified">Your email address is confirmed.</ll-alert>
        <ll-alert color="info" heading="Passkey available">Use Touch ID on this device to continue.</ll-alert>
        <ll-alert color="warning" heading="Rate limited">Too many attempts. Try again in 04:59.</ll-alert>
        <ll-alert color="error" heading="Invalid credentials" dismissible>
          The email or password is wrong. Check both and try again.
        </ll-alert>
        <ll-alert color="neutral">Session expires at 18:00 JST.</ll-alert>
      </div>`,
  }),
});

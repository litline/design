import { moduleMetadata } from '@storybook/angular-vite';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LlIcon } from '@litline/design/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Button',
  component: LlButton,
  subcomponents: { LlIconButton },
  decorators: [moduleMetadata({ imports: [LlButton, LlIconButton, LlIcon] })],
  argTypes: {
    appearanceInput: {
      name: 'll-button',
      control: 'select',
      options: ['outlined', 'filled', 'tonal', 'outlined', 'text'],
    },
    color: {
      control: 'select',
      options: ['app', 'info', 'warning', 'success', 'error', 'neutral'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  args: { appearanceInput: 'filled', color: 'app', size: 'md', disabled: false, block: false },
  parameters: {
    docs: {
      description: {
        component:
          'A lit line runs along the button on hover, and back and forth while it is `loading`. `filled` is for the main action of a view. ' +
          'Import from `@litline/design/button`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<button [ll-button]="appearanceInput" [color]="color" [size]="size" [disabled]="disabled"
      [block]="block">Upload</button>`,
  }),
});

export const Appearances = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-row">
        <button ll-button>Keep</button>
        <button ll-button="filled">Create</button>
        <button ll-button="tonal" color="info"><ll-icon>passkey</ll-icon> Use a passkey</button>
        <button ll-button="tonal" color="error">Close session</button>
        <button ll-button="outlined">Outlined</button>
        <button ll-button="text">Reset password</button>
      </div>`,
  }),
});

export const Colors = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-stack">
        @for (appearance of ['filled', 'tonal', 'outlined', 'text']; track appearance) {
          <div class="ll-story-row">
            @for (color of ['app', 'info', 'warning', 'success', 'error', 'neutral']; track color) {
              <button [ll-button]="appearance" [color]="color">{{ color }}</button>
            }
          </div>
        }
      </div>`,
  }),
});

export const Sizes = meta.story({
  name: 'Sizes',
  render: () => ({
    template: `
      <div class="ll-story-stack">
        <div class="ll-story-row">
          <button ll-button="filled" size="sm">Small</button>
          <button ll-button="filled">Medium</button>
          <button ll-button="filled" size="lg">Large</button>
        </div>
        <div class="ll-story-row">
          <button ll-button>GitHub</button>
          <button ll-button>Google</button>
          <button ll-button>OIDC-SSO</button>
          <button ll-button="tonal" color="error" size="sm">Revoke</button>
          <button ll-button size="sm">Resend code</button>
        </div>
      </div>`,
  }),
});

export const IconButtons = meta.story({
  name: 'Icon buttons',
  render: () => ({
    template: `
      <div class="ll-story-row">
        <button ll-icon-button aria-label="Show"><ll-icon>visibility</ll-icon></button>
        <button ll-icon-button aria-label="Copy"><ll-icon>content_copy</ll-icon></button>
        <button ll-icon-button="filled" aria-label="Add"><ll-icon>add</ll-icon></button>
        <button ll-icon-button="tonal" color="error" aria-label="Delete"><ll-icon>delete</ll-icon></button>
        <button ll-icon-button="text" aria-label="Close"><ll-icon>close</ll-icon></button>
        <button ll-icon-button size="sm" aria-label="More"><ll-icon>more_vert</ll-icon></button>
      </div>`,
  }),
});

export const States = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-row">
        <button ll-button="filled" disabled>Disabled</button>
        <button ll-button disabled>Disabled</button>
        <a ll-button="text" href="#" disabled>Disabled link</a>
        <button ll-button="filled" block>Block (full width)</button>
      </div>`,
  }),
});

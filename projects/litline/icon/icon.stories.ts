import { moduleMetadata } from '@storybook/angular-vite';
import { LlDivider } from '@litline/design/divider';
import { LlIcon } from '@litline/design/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Icon & divider',
  component: LlIcon,
  subcomponents: { LlDivider },
  decorators: [moduleMetadata({ imports: [LlIcon, LlDivider] })],
  parameters: {
    docs: {
      description: {
        component:
          'Material Symbols Outlined, shipped inside the package (`@litline/design/fonts.css`). ' +
          'Icons are decorative unless you give them an `aria-label`. Import from `@litline/design/icon` and `@litline/design/divider`.',
      },
    },
  },
  args: { name: 'passkey', fill: false, weight: 300, size: 24 } as Record<string, unknown>,
  argTypes: { weight: { control: { type: 'range', min: 200, max: 500, step: 100 } } },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<ll-icon [fill]="fill" [weight]="weight" [size]="size">{{ name }}</ll-icon>`,
  }),
});

export const Gallery = meta.story({
  render: () => ({
    props: {
      icons: [
        'key',
        'passkey',
        'fingerprint',
        'lock',
        'lock_open',
        'shield',
        'verified_user',
        'devices',
        'logout',
        'refresh',
        'content_copy',
        'visibility',
        'visibility_off',
        'mail',
        'warning',
        'error',
        'check_circle',
        'info',
        'settings',
        'person',
        'schedule',
        'calendar_month',
        'search',
        'delete',
      ],
    },
    template: `
      <div class="ll-story-stack">
        <div class="ll-story-row">
          @for (icon of icons; track icon) { <ll-icon [size]="24">{{ icon }}</ll-icon> }
        </div>
        <div class="ll-story-row">
          @for (icon of icons.slice(0, 12); track icon) { <ll-icon fill [size]="24">{{ icon }}</ll-icon> }
        </div>
      </div>`,
  }),
});

export const Dividers = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-stack" style="max-width: 420px">
        <span>Seam</span>
        <ll-divider />
        <span>Strong seam</span>
        <ll-divider strong />
        <div class="ll-story-row" style="height: 32px">
          <span>Left</span><ll-divider vertical /><span>Right</span>
        </div>
      </div>`,
  }),
});

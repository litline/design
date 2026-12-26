import { moduleMetadata } from '@storybook/angular-vite';
import { LlBadge, LlSpark } from '@litline/design/badge';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LlIcon } from '@litline/design/icon';
import { LL_TOOLBAR, LlToolbar } from '@litline/design/toolbar';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Toolbar',
  component: LlToolbar,
  decorators: [
    moduleMetadata({ imports: [...LL_TOOLBAR, LlButton, LlIconButton, LlIcon, LlSpark, LlBadge] }),
  ],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Header and footer of a page. `[llToolbarBrand]` for the wordmark, ' +
          '`[llToolbarSpacer]` to push items apart. Import `LL_TOOLBAR` from `@litline/design/toolbar`.',
      },
    },
  },
});

export const Header = meta.story({
  render: () => ({
    template: `
      <ll-toolbar maxWidth="1040px">
        <span llToolbarBrand><ll-spark /> Vitral</span>
        <span class="ll-label-md">Beta</span>
        <span llToolbarSpacer></span>
        <ll-badge color="app">AAL2</ll-badge>
        <button ll-icon-button="text" aria-label="Sign out"><ll-icon>logout</ll-icon></button>
      </ll-toolbar>`,
  }),
});

export const Footer = meta.story({
  render: () => ({
    template: `
      <ll-toolbar position="bottom" maxWidth="1040px">
        <span class="ll-caption">Vitral 1.0</span>
        <span llToolbarSpacer></span>
        <a ll-button="text" size="sm" href="#">Privacy</a>
        <a ll-button="text" size="sm" href="#">Status</a>
      </ll-toolbar>`,
  }),
});

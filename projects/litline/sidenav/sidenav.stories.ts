import { moduleMetadata } from '@storybook/angular-vite';
import { LlButton } from '@litline/design/button';
import { LlIcon } from '@litline/design/icon';
import { LL_LIST } from '@litline/design/list';
import { LL_SIDENAV, LlSidenav, LlSidenavContainer } from '@litline/design/sidenav';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Sidenav',
  component: LlSidenav,
  subcomponents: { LlSidenavContainer },
  decorators: [moduleMetadata({ imports: [...LL_SIDENAV, ...LL_LIST, LlButton, LlIcon] })],
  args: { mode: 'side', position: 'start' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['side', 'push', 'over'] },
    position: { control: 'inline-radio', options: ['start', 'end'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Drawer layout. `side` sits beside the content, `push` shifts it, `over` floats with a scrim ' +
          '(focus trapped, Escape closes). `llBreakpointMatches()` helps switch modes on narrow screens. ' +
          'Import `LL_SIDENAV` from `@litline/design/sidenav`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: { ...args, opened: true },
    template: `
      <ll-sidenav-container style="height: 360px; border: 1px solid var(--ll-seam); border-radius: var(--ll-radius)">
        <ll-sidenav [mode]="mode" [position]="position" [(opened)]="opened" aria-label="Console">
          <ll-nav-list>
            <div llSubheader>Library</div>
            <a ll-list-item href="#" activated><ll-icon llListItemIcon>shield</ll-icon><span llListItemTitle>Security</span></a>
            <a ll-list-item href="#"><ll-icon llListItemIcon>person</ll-icon><span llListItemTitle>Profile</span></a>
            <a ll-list-item href="#"><ll-icon llListItemIcon>key</ll-icon><span llListItemTitle>API keys</span></a>
          </ll-nav-list>
        </ll-sidenav>
        <ll-sidenav-content style="padding: 24px">
          <button ll-button (click)="opened = !opened"><ll-icon>menu</ll-icon> Toggle drawer</button>
          <p>Main content. Mode: <code>{{ mode }}</code></p>
        </ll-sidenav-content>
      </ll-sidenav-container>`,
  }),
});

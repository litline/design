import { moduleMetadata } from '@storybook/angular-vite';
import { LlIcon } from '@litline/design/icon';
import { LL_TABS, LlTabGroup, LlTab, LlTabNavBar, LlTabLink } from '@litline/design/tabs';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Tabs',
  component: LlTabGroup,
  subcomponents: { LlTab, LlTabNavBar, LlTabLink },
  decorators: [moduleMetadata({ imports: [...LL_TABS, LlIcon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Row of tabs: a lit line runs under the selected one. `ll-tab-group` for in-page panels, ' +
          '`nav[ll-tab-nav-bar]` + `a[ll-tab-link]` for routes. Import `LL_TABS` from `@litline/design/tabs`.',
      },
    },
  },
});

export const Group = meta.story({
  render: () => ({
    props: { index: 0 },
    template: `
      <ll-tab-group [(selectedIndex)]="index" aria-label="Account settings">
        <span llTabGroupAside>AAL2 VERIFIED</span>
        <ll-tab label="Security"><p>Passkeys and open sessions.</p></ll-tab>
        <ll-tab label="Profile"><p>Name, email and locale.</p></ll-tab>
        <ll-tab>
          <ng-template llTabLabel><ll-icon>key</ll-icon> API keys</ng-template>
          <ng-template llTabContent><p>Rendered only when selected.</p></ng-template>
        </ll-tab>
        <ll-tab label="Billing" disabled><p>Billing</p></ll-tab>
      </ll-tab-group>`,
  }),
});

export const Stretched = meta.story({
  render: () => ({
    template: `
      <ll-tab-group stretch style="max-width: 420px">
        <ll-tab label="Sign in"><p>Sign-in form</p></ll-tab>
        <ll-tab label="Register"><p>Registration form</p></ll-tab>
      </ll-tab-group>`,
  }),
});

export const NavBar = meta.story({
  name: 'Nav bar',
  render: () => ({
    props: { active: 'security' },
    template: `
      <nav ll-tab-nav-bar aria-label="Account">
        @for (link of ['security', 'profile', 'keys']; track link) {
          <a ll-tab-link href="#" [active]="active === link" (click)="$event.preventDefault(); active = link">{{ link }}</a>
        }
      </nav>`,
  }),
});

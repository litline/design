import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlBadge } from '@litline/design/badge';
import { LlIcon } from '@litline/design/icon';
import { LL_LIST, LlList, LlListItem, LlSelectionList, LlListOption } from '@litline/design/list';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/List',
  component: LlList,
  subcomponents: { LlListItem, LlSelectionList, LlListOption },
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, ...LL_LIST, LlIcon, LlBadge] })],
  parameters: {
    docs: {
      description: {
        component:
          '`ll-list` for rows, `ll-nav-list` for links, `ll-selection-list` (on `@angular/cdk/listbox`) ' +
          'for keyboard-navigable choices bound to forms. Import `LL_LIST` from `@litline/design/list`.',
      },
    },
  },
});

export const Basic = meta.story({
  render: () => ({
    template: `
      <ll-list style="max-width: 520px">
        <div llSubheader>Connected devices</div>
        <ll-list-item>
          <ll-icon llListItemIcon>key</ll-icon>
          <span llListItemTitle>YubiKey 5C NFC</span>
          <span llListItemLine>Registered 2026-11-02 · last used today</span>
          <ll-badge llListItemMeta color="info">FIDO2</ll-badge>
        </ll-list-item>
        <ll-list-item>
          <ll-icon llListItemIcon>fingerprint</ll-icon>
          <span llListItemTitle>MacBook Touch ID</span>
          <span llListItemLine>Registered 2026-06-14</span>
          <span llListItemMeta>Passkey</span>
        </ll-list-item>
      </ll-list>`,
  }),
});

export const SelectionList = meta.story({
  name: 'Selection list',
  render: () => ({
    props: { scopes: new FormControl(['identities:read']) },
    template: `
      <div class="ll-story-stack" style="max-width: 420px">
        <ll-selection-list multiple [formControl]="scopes" aria-label="API key scopes">
          <ll-list-option value="identities:read"><span llListItemTitle>identities:read</span><span llListItemLine>List and read identities</span></ll-list-option>
          <ll-list-option value="identities:write"><span llListItemTitle>identities:write</span><span llListItemLine>Create and update identities</span></ll-list-option>
          <ll-list-option value="sessions:revoke"><span llListItemTitle>sessions:revoke</span><span llListItemLine>End sessions</span></ll-list-option>
          <ll-list-option value="admin" disabled><span llListItemTitle>admin</span><span llListItemLine>Requires owner role</span></ll-list-option>
        </ll-selection-list>
        <ll-selection-list aria-label="Default factor" [value]="['totp']">
          <ll-list-option value="totp">Authenticator app</ll-list-option>
          <ll-list-option value="passkey">Passkey</ll-list-option>
        </ll-selection-list>
        <span class="ll-code-sm">scopes: {{ scopes.value }}</span>
      </div>`,
  }),
});

import { moduleMetadata } from '@storybook/angular-vite';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LlDivider } from '@litline/design/divider';
import { LlIcon } from '@litline/design/icon';
import {
  LL_MENU,
  LlMenu,
  LlMenuItem,
  LlMenuItemCheckbox,
  LlMenuItemRadio,
  LlMenuTrigger,
  LlContextMenuTrigger,
} from '@litline/design/menu';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Menu',
  component: LlMenu,
  subcomponents: {
    LlMenuItem,
    LlMenuItemCheckbox,
    LlMenuItemRadio,
    LlMenuTrigger,
    LlContextMenuTrigger,
  },
  decorators: [
    moduleMetadata({ imports: [...LL_MENU, LlButton, LlIconButton, LlIcon, LlDivider] }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Menus on `@angular/cdk/menu`: declare `ll-menu` in an `ng-template` and open it with ' +
          '`[llMenuTriggerFor]` or `[llContextMenuTriggerFor]`. Submenus, checkbox and radio items included. ' +
          'Import `LL_MENU` from `@litline/design/menu`.',
      },
    },
  },
});

export const Basic = meta.story({
  render: () => ({
    props: { notify: true, scheme: 'system' },
    template: `
      <div class="ll-story-row">
        <button ll-button [llMenuTriggerFor]="actions"><ll-icon>more_horiz</ll-icon> Key actions</button>
      </div>
      <ng-template #actions>
        <ll-menu>
          <div llMenuHeader>DSC_0481.arw</div>
          <button ll-menu-item><ll-icon>edit</ll-icon> Rename <span llMenuItemMeta>⌘R</span></button>
          <button ll-menu-item [llMenuTriggerFor]="more"><ll-icon>tune</ll-icon> Preferences</button>
          <button ll-menu-item disabled><ll-icon>sync</ll-icon> Re-register</button>
          <ll-divider />
          <button ll-menu-item color="error"><ll-icon>delete</ll-icon> Remove key</button>
        </ll-menu>
      </ng-template>
      <ng-template #more>
        <ll-menu>
          <button ll-menu-item-checkbox [checked]="notify" (triggered)="notify = !notify">Notify on use</button>
          <ll-divider />
          <div llMenuGroup>
            @for (s of ['light', 'dark', 'system']; track s) {
              <button ll-menu-item-radio [checked]="scheme === s" (triggered)="scheme = s">{{ s }}</button>
            }
          </div>
        </ll-menu>
      </ng-template>`,
  }),
});

export const ContextMenu = meta.story({
  name: 'Context menu',
  render: () => ({
    template: `
      <div [llContextMenuTriggerFor]="ctx" tabindex="0"
        style="display: grid; place-items: center; height: 160px; border: 1px dashed var(--ll-rule); border-radius: var(--ll-radius)">
        Right-click here
      </div>
      <ng-template #ctx>
        <ll-menu>
          <button ll-menu-item><ll-icon>content_copy</ll-icon> Copy session id</button>
          <button ll-menu-item color="error"><ll-icon>logout</ll-icon> Revoke</button>
        </ll-menu>
      </ng-template>`,
  }),
});

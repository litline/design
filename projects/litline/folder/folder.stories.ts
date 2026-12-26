import { moduleMetadata } from '@storybook/angular-vite';
import { LlFolder, LlRule } from '@litline/design/folder';
import { LL_LIST } from '@litline/design/list';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Folder',
  component: LlFolder,
  subcomponents: { LlRule },
  decorators: [moduleMetadata({ imports: [LlFolder, LlRule, ...LL_LIST] })],
  parameters: {
    docs: {
      description: {
        component:
          'A folder that is a rule over tags, drawn with that rule: one line per condition, several ' +
          'colors in a line when any of them is enough, and a dotted line when something is left out. `ll-rule` ' +
          'is the drawing alone. Import from `@litline/design/folder`.',
      },
    },
  },
});

export const Folders = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-grid">
        <a ll-folder href="#" name="Library" [count]="203" description="book" [all]="[['orange']]"></a>
        <a ll-folder href="#" name="Travel" [count]="1284" description="photo and travel" [all]="[['blue'], ['blue']]"></a>
        <a ll-folder href="#" name="Invoices" [count]="96" description="invoice, 2025 or 2026, not work"
          [all]="[['green'], ['orange', 'yellow']]" [none]="['gray']"></a>
        <a ll-folder href="#" name="Wedding" [count]="930" description="wedding, photo or music, home, not private"
          [all]="[['pink'], ['blue', 'pink'], ['yellow']]" [none]="['gray']"></a>
        <a ll-folder href="#" name="Deep" [count]="7" description="five conditions"
          [all]="[['blue'], ['blue'], ['green'], ['yellow'], ['red']]"></a>
        <a ll-folder href="#" name="Everything but work" [count]="0" description="not work" [none]="['gray']"></a>
      </div>`,
  }),
});

export const AsIcon = meta.story({
  name: 'As an icon',
  render: () => ({
    template: `
      <ll-nav-list style="max-width: 320px">
        <a ll-list-item href="#" activated><ll-rule size="sm" [all]="[['blue'], ['blue']]" /><span llListItemTitle>Travel</span></a>
        <a ll-list-item href="#"><ll-rule size="sm" [all]="[['blue'], ['red'], ['yellow']]" /><span llListItemTitle>Japan 2026</span></a>
        <a ll-list-item href="#"><ll-rule size="sm" [all]="[['green']]" [none]="['gray']" /><span llListItemTitle>Invoices</span></a>
      </ll-nav-list>`,
  }),
});

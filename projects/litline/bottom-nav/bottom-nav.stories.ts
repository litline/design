import { moduleMetadata } from '@storybook/angular-vite';
import { LL_BOTTOM_NAV } from '@litline/design/bottom-nav';
import { LlIcon } from '@litline/design/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Bottom nav',
  component: LL_BOTTOM_NAV[1],
  subcomponents: { LlBottomNav: LL_BOTTOM_NAV[0] },
  decorators: [moduleMetadata({ imports: [...LL_BOTTOM_NAV, LlIcon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Screens of an app at the bottom of a phone. On a wide screen use `ll-nav-list` in an `ll-sidenav`. ' +
          'Import from `@litline/design/bottom-nav`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: () => ({
    props: {
      here: 0,
      items: [
        ['home', 'Home'],
        ['search', 'Search'],
        ['tune', 'Explore'],
        ['library_music', 'Yours'],
      ],
    },
    template: `
      <nav ll-bottom-nav aria-label="Screens" style="max-width: 375px">
        @for (item of items; track item[0]) {
          <button type="button" ll-bottom-nav-item [active]="here === $index" (click)="here = $index">
            <ll-icon>{{ item[0] }}</ll-icon> {{ item[1] }}
          </button>
        }
      </nav>`,
  }),
});

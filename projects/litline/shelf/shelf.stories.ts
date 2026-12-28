import { moduleMetadata } from '@storybook/angular-vite';
import { LL_COVER } from '@litline/design/cover';
import { LL_SHELF } from '@litline/design/shelf';
import { ALBUMS } from '../docs/songs';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Shelf',
  component: LL_SHELF[0],
  decorators: [moduleMetadata({ imports: [...LL_SHELF, ...LL_COVER] })],
  parameters: {
    docs: {
      description: {
        component:
          'A row that goes on to the side. The arrows only show with a mouse, and when there is more to see. ' +
          'Import from `@litline/design/shelf`.',
      },
    },
  },
  args: { label: 'Just in' },
});

export const Playground = meta.story({
  render: (args) => ({
    props: { ...args, albums: ALBUMS },
    template: `
      <ll-shelf [label]="label" style="max-width: 760px">
        <a llShelfAside href="#" (click)="$event.preventDefault()">See all</a>
        @for (album of albums; track album.name) {
          <a ll-cover-tile href="#" (click)="$event.preventDefault()" [name]="album.name"
            [line]="album.artist" [src]="album.cover"></a>
        }
      </ll-shelf>`,
  }),
});

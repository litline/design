import { moduleMetadata } from '@storybook/angular-vite';
import { LL_COVER } from '@litline/design/cover';
import { ALBUMS } from '../docs/songs';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Cover',
  component: LL_COVER[0],
  subcomponents: { LlCoverTile: LL_COVER[1] },
  decorators: [moduleMetadata({ imports: [...LL_COVER] })],
  parameters: {
    docs: {
      description: {
        component:
          'Cover of a record or photo of an artist. Without an image it draws grooves that come from the name, ' +
          'so each one is different and always the same. Import from `@litline/design/cover`.',
      },
    },
  },
  args: { name: 'Ensayo general', shape: 'square', size: 220 } as Record<string, unknown>,
  argTypes: {
    shape: { control: 'inline-radio', options: ['square', 'round'] },
    size: { control: { type: 'range', min: 32, max: 400, step: 4 } },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<ll-cover [name]="name" [shape]="shape" [size]="size" />`,
  }),
});

export const Tiles = meta.story({
  parameters: {
    docs: {
      description: { story: 'The record comes out to look at it, and stays out while it plays.' },
    },
  },
  render: () => ({
    props: { albums: ALBUMS },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 32px 28px">
        @for (album of albums; track album.name) {
          <a ll-cover-tile href="#" (click)="$event.preventDefault()" [name]="album.name" [src]="album.cover"
            [line]="album.artist + ' · ' + album.year" [active]="$first"></a>
        }
      </div>`,
  }),
});

export const Artists = meta.story({
  render: () => ({
    props: { names: ['Sala Norte', 'Clara Vidal', 'Los Terrados', 'Media Pensión'] },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, 150px); gap: 32px 28px">
        @for (name of names; track name) {
          <a ll-cover-tile shape="round" href="#" (click)="$event.preventDefault()" [name]="name"></a>
        }
      </div>`,
  }),
});

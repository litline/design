import { moduleMetadata } from '@storybook/angular-vite';
import { LlCover } from '@litline/design/cover';
import { LlGroove } from '@litline/design/groove';
import { ALBUMS } from '../docs/songs';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Groove',
  component: LlGroove,
  decorators: [moduleMetadata({ imports: [LlGroove, LlCover] })],
  parameters: {
    docs: {
      description: {
        component:
          'What is playing, as a record with a single groove. The needle runs along it and lights up what has played, ' +
          'and the time is also what turns it, so it stops when the song does. Move `value` to see it. ' +
          'Import from `@litline/design/groove`.',
      },
    },
  },
  args: { value: 96, max: 243, buffer: 150, playing: true },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 243, step: 1 } },
    buffer: { control: { type: 'range', min: 0, max: 243, step: 1 } },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: { ...args, album: ALBUMS[0] },
    template: `
      <ll-groove style="max-width: 420px" [value]="value" [max]="max" [buffer]="buffer" [playing]="playing">
        <ll-cover [src]="album.cover" [name]="album.name" shape="round" />
      </ll-groove>`,
  }),
});

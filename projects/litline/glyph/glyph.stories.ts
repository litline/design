import { moduleMetadata } from '@storybook/angular-vite';
import { LlButton } from '@litline/design/button';
import { LL_GLYPHS, LlGlyph } from '@litline/design/glyph';
import { LlIcon } from '@litline/design/icon';
import preview from '../.storybook/preview';

const names = Object.keys(LL_GLYPHS);

const meta = preview.meta({
  title: 'Components/Glyph',
  component: LlGlyph,
  decorators: [moduleMetadata({ imports: [LlGlyph, LlIcon, LlButton] })],
  argTypes: {
    name: { control: 'select', options: names },
    size: { control: { type: 'range', min: 14, max: 96, step: 1 } },
  },
  args: { name: 'needle', lit: true, size: 64 },
  parameters: {
    docs: {
      description: {
        component:
          'Symbols that Material Symbols does not have, with the same weight: kinds of records, lists and rules. ' +
          'Use `ll-icon` for everything else. `lit` says that it is active. Import from `@litline/design/glyph`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<ll-glyph [name]="name" [lit]="lit" [size]="size" />`,
  }),
});

export const All = meta.story({
  render: () => ({
    props: { names },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 32px 16px">
        @for (name of names; track name) {
          <div class="ll-story-logo">
            <span class="ll-story-row" style="gap: 16px">
              <ll-glyph [name]="name" size="36" /><ll-glyph [name]="name" lit size="36" />
            </span>
            <span class="ll-caption">{{ name }}</span>
          </div>
        }
      </div>`,
  }),
});

export const NextToIcons = meta.story({
  name: 'Next to icons',
  render: () => ({
    template: `
      <div class="ll-story-row">
        <button ll-button><ll-glyph name="smart-list" /> New smart list</button>
        <button ll-button><ll-icon>playlist_add</ll-icon> Add to a list</button>
        <button ll-button><ll-glyph name="offline" /> Keep on this device</button>
      </div>`,
  }),
});

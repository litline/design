import { moduleMetadata } from '@storybook/angular-vite';
import { LL_HUES } from '@litline/design/core';
import { LlTag, LlTagSet } from '@litline/design/tag';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Tag',
  component: LlTag,
  subcomponents: { LlTagSet },
  decorators: [moduleMetadata({ imports: [LlTag, LlTagSet] })],
  argTypes: {
    hue: { control: 'select', options: [...LL_HUES] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  args: { hue: 'blue', size: 'md', removable: true },
  parameters: {
    docs: {
      description: {
        component:
          'Names something people classify. The hue is content and means nothing to the interface: for states use ' +
          '`ll-badge`. `llHueOf(text)` gives a stable hue to a new tag. Import from `@litline/design/tag`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<ll-tag [hue]="hue" [size]="size" [removable]="removable">photo</ll-tag>`,
  }),
});

export const Hues = meta.story({
  render: () => ({
    props: { hues: LL_HUES },
    template: `
      <div class="ll-story-stack">
        <ll-tag-set>@for (hue of hues; track hue) { <ll-tag [hue]="hue">{{ hue }}</ll-tag> }</ll-tag-set>
        <ll-tag-set>@for (hue of hues; track hue) { <ll-tag size="sm" [hue]="hue">{{ hue }}</ll-tag> }</ll-tag-set>
      </div>`,
  }),
});

export const Filter = meta.story({
  render: () => ({
    props: { on: { photo: true } as Record<string, boolean> },
    template: `
      <ll-tag-set role="group" aria-label="Filter by tag">
        <button ll-tag hue="blue" [selected]="!!on['photo']" (click)="on['photo'] = !on['photo']">photo</button>
        <button ll-tag hue="blue" [selected]="!!on['travel']" (click)="on['travel'] = !on['travel']">travel</button>
        <button ll-tag hue="yellow" [selected]="!!on['2026']" (click)="on['2026'] = !on['2026']">2026</button>
        <button ll-tag hue="gray" disabled>work</button>
      </ll-tag-set>`,
  }),
});

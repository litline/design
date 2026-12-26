import { moduleMetadata } from '@storybook/angular-vite';
import { LlParts } from '@litline/design/parts';
import { LL_VIEWER } from '@litline/design/viewer';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Viewer',
  decorators: [moduleMetadata({ imports: [...LL_VIEWER, LlParts] })],
  parameters: {
    docs: {
      description: {
        component:
          'Dark glass by day and by night, with a corner cut off. For data that is alive: transfers, ' +
          'codes, readings. Import from `@litline/design/viewer`.',
      },
    },
  },
});

export const Transfer = meta.story({
  render: () => ({
    props: {
      done: Array.from({ length: 78 }, (_, i) => i),
      active: [78, 79, 80, 83],
    },
    template: `
      <ll-viewer style="max-width: 460px">
        <ll-viewer-row label="Marta and Leo, final cut.mov" color="app">66 %</ll-viewer-row>
        <ll-parts [total]="120" [done]="done" [active]="active" aria-label="Marta and Leo, final cut.mov" />
        <p llViewerNote>3.3 of 5.0 GB, 4 min left</p>
      </ll-viewer>`,
  }),
});

export const Rows = meta.story({
  render: () => ({
    template: `
      <ll-viewer style="max-width: 360px">
        <ll-viewer-row label="Identity" color="success">Verified</ll-viewer-row>
        <ll-viewer-row label="Last access">12 min ago</ll-viewer-row>
        <ll-viewer-row label="Recovery codes" color="warning">2 left</ll-viewer-row>
      </ll-viewer>`,
  }),
});

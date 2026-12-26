import { moduleMetadata } from '@storybook/angular-vite';
import { LlDroppedFile, LlDropTarget, LlDropzone } from '@litline/design/dropzone';
import { LlIcon } from '@litline/design/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Dropzone',
  component: LlDropzone,
  subcomponents: { LlDropTarget },
  decorators: [moduleMetadata({ imports: [LlDropzone, LlDropTarget, LlIcon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Takes files and whole folders, and gives each file with its path. `llDropTarget` does the same on any ' +
          'element, such as the whole page. Import from `@litline/design/dropzone`.',
      },
    },
  },
});

export const Default = meta.story({
  render: () => ({
    props: { files: [] as LlDroppedFile[] },
    template: `
      <div class="ll-story-stack" style="max-width: 520px">
        <ll-dropzone (filesDropped)="files = $event">
          <ll-icon>upload</ll-icon>
          <strong>Drop your files here</strong>
          <span>or click to choose them</span>
        </ll-dropzone>
        @for (item of files; track item.path) { <span class="ll-body-sm">{{ item.path }}</span> }
      </div>`,
  }),
});

export const Disabled = meta.story({
  render: () => ({
    template: `
      <ll-dropzone disabled style="max-width: 520px">
        <ll-icon>cloud_off</ll-icon>
        <strong>No space left</strong>
        <span>Empty the trash to upload more</span>
      </ll-dropzone>`,
  }),
});

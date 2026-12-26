import { moduleMetadata } from '@storybook/angular-vite';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LlIcon } from '@litline/design/icon';
import { LlTooltip } from '@litline/design/tooltip';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Tooltip',
  component: LlTooltip,
  decorators: [moduleMetadata({ imports: [LlTooltip, LlButton, LlIconButton, LlIcon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Short label on hover and keyboard focus, also set as the accessible description. ' +
          'Escape hides it. Import from `@litline/design/tooltip`.',
      },
    },
  },
});

export const Positions = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-row" style="padding: 48px">
        @for (p of ['above', 'below', 'before', 'after']; track p) {
          <button ll-button [llTooltip]="'Tooltip ' + p" [llTooltipPosition]="$any(p)">{{ p }}</button>
        }
        <button ll-icon-button aria-label="Copy session id" llTooltip="Copy to clipboard">
          <ll-icon>content_copy</ll-icon>
        </button>
      </div>`,
  }),
});

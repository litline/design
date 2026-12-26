import { moduleMetadata } from '@storybook/angular-vite';
import { LlMeter } from '@litline/design/meter';
import { LlProgressBar } from '@litline/design/progress-bar';
import { LlProgressSpinner } from '@litline/design/progress-spinner';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Progress & meter',
  component: LlProgressBar,
  subcomponents: { LlProgressSpinner, LlMeter },
  decorators: [moduleMetadata({ imports: [LlProgressBar, LlProgressSpinner, LlMeter] })],
  parameters: {
    docs: {
      description: {
        component:
          '`ll-progress-bar` (determinate, indeterminate, buffer, query), `ll-progress-spinner` ' +
          'and `ll-meter` (segments for quotas, steps or password strength). Each lives in its own entry point.',
      },
    },
  },
});

export const ProgressBars = meta.story({
  name: 'Progress bars',
  render: () => ({
    template: `
      <div class="ll-story-stack" style="max-width: 420px">
        <ll-progress-bar aria-label="Upload" [value]="62" />
        <ll-progress-bar aria-label="Sync" mode="buffer" [value]="40" [buffer]="70" color="info" />
        <ll-progress-bar aria-label="Loading" mode="indeterminate" color="warning" />
        <ll-progress-bar aria-label="Querying" mode="query" />
      </div>`,
  }),
});

export const Spinners = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-row">
        <ll-progress-spinner aria-label="Loading" />
        <ll-progress-spinner aria-label="Loading" color="info" [diameter]="28" />
        <ll-progress-spinner aria-label="72 percent" mode="determinate" [value]="72" color="warning" [diameter]="56" />
      </div>`,
  }),
});

export const Meters = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-stack" style="max-width: 420px">
        <ll-meter label="Step 2 of 3" valueText="66%" [segments]="3" [value]="2" />
        <ll-meter appearance="glass" label="Password strength" valueText="Strong"
          [segments]="4" [value]="3" hint="12+ characters with mixed case, digits and a symbol." />
        <ll-meter appearance="glass" label="Password strength" valueText="Weak" color="error"
          [segments]="4" [value]="1" />
      </div>`,
  }),
});

import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlSlider } from '@litline/design/slider';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Slider',
  component: LlSlider,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, LlSlider] })],
  args: {
    min: 0,
    max: 100,
    step: 1,
    value: 40,
    showValue: true,
    showTicks: false,
    disabled: false,
    color: 'app',
  },
  argTypes: {
    color: {
      control: 'select',
      options: ['app', 'info', 'warning', 'success', 'error', 'neutral'],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Fader on a native range input, so keyboard and screen readers work as usual. ' +
          'Import from `@litline/design/slider`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<ll-slider aria-label="Level" [min]="min" [max]="max" [step]="step" [(value)]="value"
      [showValue]="showValue" [showTicks]="showTicks" [disabled]="disabled" [color]="color" style="max-width: 420px" />`,
  }),
});

export const SessionLifetime = meta.story({
  name: 'Session lifetime',
  render: () => ({
    props: { ttl: new FormControl(30), minutes: (v: number) => `${v} MIN` },
    template: `
      <div class="ll-story-stack" style="max-width: 420px">
        <span class="ll-caption" id="ttl-label">Idle timeout</span>
        <ll-slider aria-labelledby="ttl-label" [formControl]="ttl" [min]="5" [max]="60" [step]="5"
          showValue showTicks [displayWith]="minutes" color="info" />
      </div>`,
  }),
});

import { moduleMetadata } from '@storybook/angular-vite';
import { LlButton } from '@litline/design/button';
import {
  LL_EXPANSION,
  LlExpansionPanel,
  LlAccordion,
  LlExpansionPanelHeader,
} from '@litline/design/expansion';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Expansion panel',
  component: LlExpansionPanel,
  subcomponents: { LlAccordion, LlExpansionPanelHeader },
  decorators: [moduleMetadata({ imports: [...LL_EXPANSION, LlButton] })],
  parameters: {
    docs: {
      description: {
        component:
          'Collapsible panels on `@angular/cdk/accordion`. Wrap them in `ll-accordion` so only one is open ' +
          '(or add `multi`). Import `LL_EXPANSION` from `@litline/design/expansion`.',
      },
    },
  },
});

export const Accordion = meta.story({
  render: () => ({
    template: `
      <ll-accordion style="max-width: 560px">
        <ll-expansion-panel expanded>
          <ll-expansion-panel-header>
            <ll-panel-title>Recovery codes</ll-panel-title>
            <ll-panel-description>8 of 10 left</ll-panel-description>
          </ll-expansion-panel-header>
          <p>Store these codes offline. Each one works once.</p>
          <ll-action-row><button ll-button>Regenerate</button></ll-action-row>
        </ll-expansion-panel>
        <ll-expansion-panel>
          <ll-expansion-panel-header>
            <ll-panel-title>Authenticator app</ll-panel-title>
            <ll-panel-description>TOTP · configured</ll-panel-description>
          </ll-expansion-panel-header>
          <ng-template llExpansionPanelContent><p>Lazy content, rendered on first open.</p></ng-template>
        </ll-expansion-panel>
        <ll-expansion-panel disabled>
          <ll-expansion-panel-header>
            <ll-panel-title>SMS</ll-panel-title>
            <ll-panel-description>Disabled by policy</ll-panel-description>
          </ll-expansion-panel-header>
        </ll-expansion-panel>
      </ll-accordion>`,
  }),
});

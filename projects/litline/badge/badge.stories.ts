import { moduleMetadata } from '@storybook/angular-vite';
import { LlBadge, LlBadgeDirective, LlSpark } from '@litline/design/badge';
import { LlIconButton } from '@litline/design/button';
import { LlIcon } from '@litline/design/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Badge & spark',
  component: LlBadge,
  subcomponents: { LlSpark, LlBadgeDirective },
  decorators: [
    moduleMetadata({ imports: [LlBadge, LlSpark, LlBadgeDirective, LlIconButton, LlIcon] }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '`ll-badge` says a state with a spark, `ll-spark` is the spark alone and `[llBadge]` a count ' +
          'or a spark on another element. Import from `@litline/design/badge`.',
      },
    },
  },
});

export const States = meta.story({
  name: 'States',
  render: () => ({
    template: `
      <div class="ll-story-row">
        <ll-badge color="app">Current</ll-badge>
        <ll-badge color="info">Passkey</ll-badge>
        <ll-badge color="warning">Expires in 2h</ll-badge>
        <ll-badge color="error">Revoked</ll-badge>
        <ll-badge color="neutral">Idle</ll-badge>
        <ll-badge color="neutral" [spark]="false">No spark</ll-badge>
      </div>`,
  }),
});

export const Sparks = meta.story({
  name: 'Sparks',
  render: () => ({
    template: `
      <div class="ll-story-row">
        <ll-spark color="app" /> <ll-spark color="info" /> <ll-spark color="warning" />
        <ll-spark color="error" /> <ll-spark color="off" />
      </div>`,
  }),
});

export const CountBadges = meta.story({
  name: 'Count badges',
  render: () => ({
    template: `
      <div class="ll-story-row">
        <button ll-icon-button aria-label="3 alerts" llBadge="3">
          <ll-icon>notifications</ll-icon>
        </button>
        <button ll-icon-button aria-label="12 sessions" llBadge="12" llBadgeColor="info">
          <ll-icon>devices</ll-icon>
        </button>
        <button ll-icon-button aria-label="Mail" llBadge llBadgeColor="app" llBadgeDescription="New mail">
          <ll-icon>mail</ll-icon>
        </button>
      </div>`,
  }),
});

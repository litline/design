import { moduleMetadata } from '@storybook/angular-vite';
import { LlBadge } from '@litline/design/badge';
import { LlButton } from '@litline/design/button';
import { LL_CARD, LlCard, LlCardHeader, LlCardActions } from '@litline/design/card';
import { LlIcon } from '@litline/design/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Card',
  component: LlCard,
  subcomponents: { LlCardHeader, LlCardActions },
  decorators: [moduleMetadata({ imports: [...LL_CARD, LlButton, LlBadge, LlIcon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Cartridge cards: `raised` (bevel + hard shadow), `well` (recessed) or `outlined`. ' +
          'Header strip, content and actions slots. Import `LL_CARD` from `@litline/design/card`.',
      },
    },
  },
});

export const Appearances = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-grid">
        @for (appearance of ['raised', 'well', 'outlined']; track appearance) {
          <ll-card [appearance]="appearance">
            <ll-card-content>
              <span llCardMeta>{{ appearance }}</span>
              <h3 llCardTitle>Recovery codes</h3>
              <p llCardSubtitle>8 of 10 codes left. Store them offline.</p>
            </ll-card-content>
          </ll-card>
        }
      </div>`,
  }),
});

export const WithHeaderAndActions = meta.story({
  name: 'Header & actions',
  render: () => ({
    template: `
      <ll-card style="max-width: 460px">
        <ll-card-header>
          <span>Connected devices</span>
          <ll-badge color="info">2 keys</ll-badge>
        </ll-card-header>
        <ll-card-content>
          <h3 llCardTitle>YubiKey 5C NFC</h3>
          <p llCardSubtitle>Registered 2026-11-02 · Last used today</p>
        </ll-card-content>
        <ll-card-actions>
          <button ll-button>Rename</button>
          <button ll-button="tonal" color="error">Remove key</button>
        </ll-card-actions>
      </ll-card>`,
  }),
});

export const ColoredHeader = meta.story({
  name: 'Colored header',
  render: () => ({
    template: `
      <ll-card style="max-width: 460px">
        <ll-card-header color="warning">Almost full</ll-card-header>
        <ll-card-content>
          <p llCardSubtitle>Too many attempts. Try again in 04:59.</p>
        </ll-card-content>
      </ll-card>`,
  }),
});

export const Interactive = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-grid">
        <button ll-card interactive>
          <ll-card-content>
            <ll-icon>passkey</ll-icon>
            <h3 llCardTitle>Add a passkey</h3>
            <p llCardSubtitle>Sign in with your device.</p>
          </ll-card-content>
        </button>
        <a ll-card interactive href="#">
          <ll-card-content>
            <ll-icon>key</ll-icon>
            <h3 llCardTitle>Add a security key</h3>
            <p llCardSubtitle>FIDO2 / WebAuthn.</p>
          </ll-card-content>
        </a>
      </div>`,
  }),
});

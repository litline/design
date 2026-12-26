import { Component, signal } from '@angular/core';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlLogo, type LlAppName } from '@litline/design/logo';
import preview from '../.storybook/preview';

const NAMES: Record<LlAppName, string> = { bia: 'Bia', vitral: 'Vitral', 'block-io': 'Block IO' };

@Component({
  selector: 'll-story-splash',
  imports: [LlLogo],
  template: `
    <div class="ll-story-splash">
      <ll-logo size="140" [app]="app()" [loading]="loading()" />
      <div class="ll-story-row">
        @for (name of names; track name) {
          <button class="ll-story-button" type="button" (click)="open(name)">
            Open {{ labels[name] }}
          </button>
        }
        <button class="ll-story-button" type="button" (click)="close()">Back to Litline</button>
      </div>
    </div>
  `,
})
class Splash {
  protected readonly labels = NAMES;
  protected readonly names = Object.keys(NAMES) as LlAppName[];
  protected readonly app = signal<LlAppName | null>(null);
  protected readonly loading = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  protected open(name: LlAppName) {
    clearTimeout(this.timer);
    this.app.set(name);
    this.loading.set(true);
    this.timer = setTimeout(() => this.loading.set(false), 2600);
  }
  protected close() {
    clearTimeout(this.timer);
    this.loading.set(false);
    this.app.set(null);
  }
}

const meta = preview.meta({
  title: 'Brand/Logo',
  component: LlLogo,
  decorators: [moduleMetadata({ imports: [LlLogo, Splash] })],
  argTypes: {
    app: { control: 'select', options: [null, 'bia', 'vitral', 'block-io'] },
    size: { control: { type: 'range', min: 16, max: 240, step: 1 } },
    duration: { control: { type: 'range', min: 800, max: 4000, step: 100 } },
  },
  args: { app: null, loading: false, size: 140, mono: false, duration: 2000 },
  parameters: {
    docs: {
      description: {
        component:
          'Two thin strokes and one lit core. Change `app` to see the light escape and draw the logo of the app. ' +
          'With reduced motion the logo changes at once. Import from `@litline/design/logo`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<ll-logo [app]="app" [loading]="loading" [size]="size" [mono]="mono" [duration]="duration" />`,
  }),
});

export const Family = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-row">
        <div class="ll-story-logo"><ll-logo size="96" aria-label="" />Litline</div>
        <div class="ll-story-logo"><ll-logo size="96" app="bia" aria-label="" />Bia</div>
        <div class="ll-story-logo"><ll-logo size="96" app="vitral" aria-label="" />Vitral</div>
        <div class="ll-story-logo"><ll-logo size="96" app="block-io" aria-label="" />Block IO</div>
      </div>`,
  }),
});

export const Loading = meta.story({
  render: () => ({ template: `<ll-logo size="140" loading />` }),
});

export const SplashScreen = meta.story({
  name: 'Splash',
  parameters: {
    docs: { description: { story: 'Waits as Litline and turns into the app once it is ready.' } },
  },
  render: () => ({ template: `<ll-story-splash />` }),
});

export const Sizes = meta.story({
  render: () => ({
    template: `
      <div class="ll-story-stack">
        @for (app of [null, 'bia', 'vitral', 'block-io']; track app) {
          <div class="ll-story-row">
            @for (size of [96, 48, 32, 24, 16]; track size) { <ll-logo [app]="app" [size]="size" /> }
          </div>
        }
      </div>`,
  }),
});

export const Mono = meta.story({
  name: 'One ink',
  render: () => ({
    template: `
      <div class="ll-story-row">
        @for (app of [null, 'bia', 'vitral', 'block-io']; track app) { <ll-logo mono size="96" [app]="app" /> }
      </div>`,
  }),
});

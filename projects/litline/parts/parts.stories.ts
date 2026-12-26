import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { LlButton } from '@litline/design/button';
import { LlParts } from '@litline/design/parts';
import preview from '../.storybook/preview';

const TOTAL = 320;

/** Eight parts at a time, each with its own luck. */
@Component({
  selector: 'fake-transfer',
  imports: [LlParts, LlButton],
  template: `
    <ll-parts [total]="total" [done]="done()" [active]="active()" aria-label="holiday.mov" />
    <p class="ll-caption">{{ done().size }} of {{ total }} parts</p>
    <button ll-button size="sm" (click)="restart()">Start again</button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FakeTransfer {
  readonly total = TOTAL;
  private readonly state = signal({ done: new Set<number>(), active: new Set<number>(), next: 0 });
  readonly done = computed(() => this.state().done);
  readonly active = computed(() => this.state().active);

  constructor() {
    const timer = setInterval(() => this.step(), 120);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  restart(): void {
    this.state.set({ done: new Set(), active: new Set(), next: 0 });
  }

  private step(): void {
    const { done, active, next } = this.state();
    if (done.size === TOTAL) return;
    const arrived = [...active].filter(() => Math.random() < 0.3);
    const flying = new Set([...active].filter((part) => !arrived.includes(part)));
    let upcoming = next;
    while (flying.size < 8 && upcoming < TOTAL) flying.add(upcoming++);
    this.state.set({ done: new Set([...done, ...arrived]), active: flying, next: upcoming });
  }
}

const meta = preview.meta({
  title: 'Components/Parts',
  component: LlParts,
  parameters: {
    docs: {
      description: {
        component:
          'Progress of a transfer that moves in parts, several at once and out of order. For anything else, ' +
          '`ll-progress-bar` is simpler to read. Import from `@litline/design/parts`.',
      },
    },
  },
});

export const Transfer = meta.story({
  render: () => ({
    moduleMetadata: { imports: [FakeTransfer] },
    template: '<fake-transfer style="display: block; max-width: 420px" />',
  }),
});

export const Resumed = meta.story({
  render: () => ({
    props: {
      done: Array.from({ length: 40 }, (_, i) => i).filter((i) => i % 5 && i !== 12),
      active: [0, 5, 10, 12],
    },
    moduleMetadata: { imports: [LlParts] },
    template: `<ll-parts style="max-width: 420px" [total]="64" [done]="done" [active]="active" aria-label="notes.zip" />`,
  }),
});

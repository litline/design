import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { LlColor, llColorClass } from '@litline/design/core';

export type LlProgressBarMode = 'determinate' | 'indeterminate' | 'buffer' | 'query';

const clamp = (v: number) => Math.max(0, Math.min(100, v || 0));

/**
 * Progress bar.
 *
 *   <ll-progress-bar [value]="66" aria-label="Upload" />
 *   <ll-progress-bar mode="indeterminate" />
 */
@Component({
  selector: 'll-progress-bar',
  exportAs: 'llProgressBar',
  template: `
    @if (mode() === 'buffer') {
      <div class="ll-progress-bar__buffer" [style.width.%]="buffer()"></div>
    }
    <div class="ll-progress-bar__fill" [style.width.%]="determinate() ? value() : null"></div>
  `,
  styleUrl: 'progress-bar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    '[attr.aria-valuenow]': 'determinate() ? value() : null',
    '[class]': '"ll-progress-bar ll-progress-bar--" + mode() + " " + colorClass()',
  },
})
export class LlProgressBar {
  readonly mode = input<LlProgressBarMode>('determinate');
  /** 0–100. */
  readonly value = input(0, { transform: (v: unknown) => clamp(numberAttribute(v)) });
  /** 0–100, only for `buffer` mode. */
  readonly buffer = input(0, { transform: (v: unknown) => clamp(numberAttribute(v)) });
  readonly color = input<LlColor>('app');

  protected readonly determinate = computed(
    () => this.mode() === 'determinate' || this.mode() === 'buffer',
  );
  protected readonly colorClass = computed(() => llColorClass(this.color()));
}

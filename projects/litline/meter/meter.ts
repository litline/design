import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { LlColor, llColorClass } from '@litline/design/core';

/**
 * Segmented meter: used quota, password strength, steps of a flow.
 *
 *   <ll-meter label="Used space" valueText="66%" [segments]="12" [value]="8" />
 *   <ll-meter appearance="glass" label="Password" valueText="Strong" [segments]="4" [value]="3"
 *             color="success" hint="12 characters or more, mixed case." />
 */
@Component({
  selector: 'll-meter',
  exportAs: 'llMeter',
  template: `
    @if (label() || valueText()) {
      <div class="ll-meter__header">
        <span class="ll-meter__label">{{ label() }}</span>
        <span class="ll-meter__value">{{ valueText() }}</span>
      </div>
    }
    <div class="ll-meter__track" [style.grid-template-columns]="'repeat(' + segments() + ', 1fr)'">
      @for (lit of cells(); track $index) {
        <span class="ll-meter__segment" [class.ll-meter__segment--lit]="lit"></span>
      }
    </div>
    @if (hint()) {
      <span class="ll-meter__hint">{{ hint() }}</span>
    }
  `,
  styleUrl: 'meter.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'meter',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'segments()',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-valuetext]': 'valueText() || null',
    '[attr.aria-label]': 'label() || null',
    '[class]': '"ll-meter ll-meter--" + appearance() + " " + colorClass()',
  },
})
export class LlMeter {
  readonly segments = input(3, { transform: (v: unknown) => Math.max(1, numberAttribute(v, 3)) });
  /** Number of lit segments. */
  readonly value = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  readonly label = input('');
  /** Readout shown on the right of the label, e.g. `66%` or `Strong`. */
  readonly valueText = input('');
  readonly hint = input('');
  readonly color = input<LlColor>('app');
  /** `plain` sits directly on a surface; `inset` draws its own hollow. */
  readonly appearance = input<'plain' | 'glass'>('plain');

  protected readonly colorClass = computed(() => llColorClass(this.color()));
  protected readonly cells = computed(() =>
    Array.from({ length: this.segments() }, (_, i) => i < Math.round(this.value())),
  );
}

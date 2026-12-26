import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { LlIntl } from '@litline/design/core';

/** Indexes of parts, from 0. */
export type LlPartIndexes = ReadonlySet<number> | readonly number[];

const toSet = (parts: LlPartIndexes): ReadonlySet<number> =>
  parts instanceof Set ? parts : new Set(parts as readonly number[]);

/**
 * Map of a transfer that moves in parts, several at a time and out of order. Each cell lights up
 * when its part arrives, so a retry or a gap is visible, unlike in a plain progress bar.
 *
 *   <ll-parts [total]="320" [done]="arrived()" [active]="inFlight()" aria-label="holiday.mov" />
 *
 * With more parts than `maxCells`, each cell stands for several and lights up little by little.
 * `done` and `active` are compared by reference: pass a new set when they change.
 */
@Component({
  selector: 'll-parts',
  exportAs: 'llParts',
  template: `
    @for (cell of cells(); track $index) {
      <span
        class="ll-part"
        [class.ll-part--active]="cell.active"
        [style.--ll-part-light]="cell.light"
        [style.--ll-part-at]="cell.at"
      ></span>
    }
  `,
  styleUrl: 'parts.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-parts',
    role: 'progressbar',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'total()',
    '[attr.aria-valuenow]': 'doneCount()',
    '[attr.aria-valuetext]': 'intl.partsLabel(doneCount(), total())',
  },
})
export class LlParts {
  protected readonly intl = inject(LlIntl);

  readonly total = input.required({
    transform: (v: unknown) => Math.max(0, Math.floor(numberAttribute(v, 0))),
  });
  readonly done = input<LlPartIndexes>([]);
  /** Parts on their way right now. */
  readonly active = input<LlPartIndexes>([]);
  readonly maxCells = input(120, {
    transform: (v: unknown) => Math.max(1, Math.floor(numberAttribute(v, 120))),
  });

  private readonly doneSet = computed(() => toSet(this.done()));
  private readonly activeSet = computed(() => toSet(this.active()));
  protected readonly doneCount = computed(() => this.doneSet().size);

  protected readonly cells = computed(() => {
    const total = this.total();
    const count = Math.min(total, this.maxCells());
    const done = this.doneSet();
    const active = this.activeSet();

    return Array.from({ length: count }, (_, i) => {
      const from = Math.floor((i * total) / count);
      const to = Math.floor(((i + 1) * total) / count);
      let arrived = 0;
      let moving = false;
      for (let part = from; part < to; part++) {
        if (done.has(part)) arrived++;
        else if (active.has(part)) moving = true;
      }
      return {
        light: `${Math.round((arrived / (to - from)) * 100)}%`,
        at: `${Math.round((i / Math.max(1, count - 1)) * 100)}%`,
        active: moving,
      };
    });
  });
}

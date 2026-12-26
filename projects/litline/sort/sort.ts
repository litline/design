import { CdkColumnDef } from '@angular/cdk/table';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  model,
  OnInit,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';

export type LlSortDirection = 'asc' | 'desc' | '';

export interface LlSortState {
  active: string;
  direction: LlSortDirection;
}

export interface LlSortable {
  id: string;
  start: LlSortDirection | null;
  disableClear: boolean | null;
}

/**
 * Sorting state for a table. Pair it with `ll-sort-header` on header cells and
 * `LlTableDataSource.sort`, or listen to `(sortChange)` for server-side sorting.
 *
 *   <table ll-table llSort [(llSortActive)]="column" [dataSource]="rows">…
 */
@Directive({
  selector: '[llSort]',
  exportAs: 'llSort',
})
export class LlSort {
  readonly active = model('', { alias: 'llSortActive' });
  readonly direction = model<LlSortDirection>('', { alias: 'llSortDirection' });
  /** First direction when a header is clicked. */
  readonly start = input<'asc' | 'desc'>('asc', { alias: 'llSortStart' });
  /** Skips the unsorted state when cycling. */
  readonly disableClear = input(false, {
    alias: 'llSortDisableClear',
    transform: booleanAttribute,
  });
  readonly disabled = input(false, { alias: 'llSortDisabled', transform: booleanAttribute });
  readonly sortChange = output<LlSortState>();

  /** Sorts by a column, cycling its direction if it is already active. */
  sort(sortable: LlSortable): void {
    if (this.active() !== sortable.id) {
      this.active.set(sortable.id);
      this.direction.set(sortable.start ?? this.start());
    } else {
      this.direction.set(this.nextDirection(sortable));
    }
    this.sortChange.emit({ active: this.active(), direction: this.direction() });
  }

  private nextDirection(sortable: LlSortable): LlSortDirection {
    const start = sortable.start ?? this.start();
    const cycle: LlSortDirection[] = start === 'desc' ? ['desc', 'asc'] : ['asc', 'desc'];
    if (!(sortable.disableClear ?? this.disableClear())) cycle.push('');
    const next = cycle.indexOf(this.direction()) + 1;
    return cycle[next >= cycle.length ? 0 : next];
  }
}

/**
 * Sortable column header. Uses the column name from `llColumnDef`, or `ll-sort-header="id"`.
 *
 *   <th ll-header-cell *llHeaderCellDef ll-sort-header>Issued at</th>
 */
@Component({
  selector: '[ll-sort-header]',
  exportAs: 'llSortHeader',
  imports: [LlIcon],
  template: `
    <button
      type="button"
      class="ll-sort-header__button"
      [disabled]="isDisabled()"
      [attr.aria-description]="description()"
      (click)="toggle()"
    >
      <ng-content />
      <ll-icon class="ll-sort-header__arrow" [size]="16" aria-hidden="true">
        {{ direction() === 'desc' ? 'arrow_downward' : 'arrow_upward' }}
      </ll-icon>
    </button>
  `,
  styleUrl: 'sort.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-sort-header',
    '[class.ll-sort-header--sorted]': 'direction() !== ""',
    '[class.ll-sort-header--end]': 'arrowPosition() === "before"',
    '[attr.aria-sort]': 'ariaSort()',
  },
})
export class LlSortHeader implements LlSortable, OnInit {
  private readonly sorter = inject(LlSort, { optional: true });
  private readonly columnDef = inject(CdkColumnDef, { optional: true });
  private readonly intl = inject(LlIntl);

  readonly idInput = input('', { alias: 'll-sort-header' });
  readonly startInput = input<LlSortDirection | null>(null, { alias: 'start' });
  readonly disableClearInput = input<boolean | null>(null, { alias: 'disableClear' });
  readonly disabled = input(false, { alias: 'sortHeaderDisabled', transform: booleanAttribute });
  /** `before` puts the arrow before the label, for end-aligned columns. */
  readonly arrowPosition = input<'before' | 'after'>('after');

  private readonly resolvedId = signal('');
  get id(): string {
    return this.resolvedId();
  }
  get start() {
    return this.startInput();
  }
  get disableClear() {
    return this.disableClearInput();
  }

  protected readonly direction = computed<LlSortDirection>(() =>
    this.sorter && this.resolvedId() && this.sorter.active() === this.resolvedId()
      ? this.sorter.direction()
      : '',
  );
  protected readonly isDisabled = computed(() => this.disabled() || !!this.sorter?.disabled());
  protected readonly ariaSort = computed(() =>
    this.direction() === 'asc' ? 'ascending' : this.direction() === 'desc' ? 'descending' : 'none',
  );
  protected readonly description = computed(() =>
    this.direction() === 'asc'
      ? this.intl.sortAscending
      : this.direction() === 'desc'
        ? this.intl.sortDescending
        : null,
  );

  ngOnInit(): void {
    this.resolvedId.set(this.idInput() || this.columnDef?.name || '');
  }

  toggle(): void {
    if (!this.sorter || this.isDisabled()) return;
    this.sorter.sort(this);
  }
}

export const LL_SORT = [LlSort, LlSortHeader] as const;

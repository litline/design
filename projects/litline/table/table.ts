import { _isNumberValue } from '@angular/cdk/coercion';
import { DataSource } from '@angular/cdk/collections';
import {
  CDK_ROW_TEMPLATE,
  CDK_TABLE,
  CdkCell,
  CdkCellDef,
  CdkCellOutlet,
  CdkColumnDef,
  CdkFooterCell,
  CdkFooterCellDef,
  CdkFooterRow,
  CdkFooterRowDef,
  CdkHeaderCell,
  CdkHeaderCellDef,
  CdkHeaderRow,
  CdkHeaderRowDef,
  CdkNoDataRow,
  CdkRow,
  CdkRowDef,
  CdkTable,
  DataRowOutlet,
  FooterRowOutlet,
  HeaderRowOutlet,
  NoDataRowOutlet,
  STICKY_POSITIONING_LISTENER,
} from '@angular/cdk/table';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  Input,
  ModelSignal,
  OutputRef,
  Signal,
  ViewEncapsulation,
} from '@angular/core';
import { outputToObservable } from '@angular/core/rxjs-interop';
import {
  BehaviorSubject,
  combineLatest,
  map,
  merge,
  Observable,
  of,
  startWith,
  Subject,
  Subscription,
} from 'rxjs';

/**
 * Data table on a native `<table>`, built on `@angular/cdk/table` with the same API as `mat-table`.
 *
 *   <table ll-table [dataSource]="sessions" interactive>
 *     <ng-container llColumnDef="id">
 *       <th ll-header-cell *llHeaderCellDef>Session ID</th>
 *       <td ll-cell *llCellDef="let s" class="ll-cell--mono">{{ s.id }}</td>
 *     </ng-container>
 *     <tr ll-header-row *llHeaderRowDef="columns"></tr>
 *     <tr ll-row *llRowDef="let row; columns: columns"></tr>
 *     <tr *llNoDataRow><td [attr.colspan]="columns.length">No sessions</td></tr>
 *   </table>
 */
@Component({
  selector: 'table[ll-table]',
  exportAs: 'llTable',
  imports: [HeaderRowOutlet, DataRowOutlet, NoDataRowOutlet, FooterRowOutlet],
  template: `
    <ng-content select="caption" />
    <ng-content select="colgroup, col" />
    <thead role="rowgroup">
      <ng-container headerRowOutlet />
    </thead>
    <tbody role="rowgroup">
      <ng-container rowOutlet />
      <ng-container noDataRowOutlet />
    </tbody>
    <tfoot role="rowgroup">
      <ng-container footerRowOutlet />
    </tfoot>
  `,
  styleUrl: 'table.scss',
  encapsulation: ViewEncapsulation.None,
  // The CDK table drives its own rendering.
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    { provide: CdkTable, useExisting: LlTable },
    { provide: CDK_TABLE, useExisting: LlTable },
    { provide: STICKY_POSITIONING_LISTENER, useValue: null },
  ],
  host: {
    class: 'll-table',
    '[class.ll-table--fixed]': 'fixedLayout',
    '[class.ll-table--interactive]': 'interactive',
    '[class.ll-table--dense]': 'dense',
  },
})
export class LlTable<T> extends CdkTable<T> {
  protected override stickyCssClass = 'll-table-sticky';
  protected override needsPositionStickyOnElement = false;
  /** Highlights rows on hover, for clickable rows. */
  @Input({ transform: booleanAttribute }) interactive = false;
  /** Smaller row padding. */
  @Input({ transform: booleanAttribute }) dense = false;
}

@Directive({
  selector: '[llCellDef]',
  providers: [{ provide: CdkCellDef, useExisting: LlCellDef }],
})
export class LlCellDef extends CdkCellDef {}

@Directive({
  selector: '[llHeaderCellDef]',
  providers: [{ provide: CdkHeaderCellDef, useExisting: LlHeaderCellDef }],
})
export class LlHeaderCellDef extends CdkHeaderCellDef {}

@Directive({
  selector: '[llFooterCellDef]',
  providers: [{ provide: CdkFooterCellDef, useExisting: LlFooterCellDef }],
})
export class LlFooterCellDef extends CdkFooterCellDef {}

@Directive({
  selector: '[llColumnDef]',
  providers: [{ provide: CdkColumnDef, useExisting: LlColumnDef }],
})
export class LlColumnDef extends CdkColumnDef {
  @Input('llColumnDef')
  override get name(): string {
    return this._name;
  }
  override set name(name: string) {
    this._setNameInput(name);
  }

  protected override _updateColumnCssClassName(): void {
    super._updateColumnCssClassName();
    this._columnCssClassName!.push(`ll-column-${this.cssClassFriendlyName}`);
  }
}

@Directive({
  selector: 'th[ll-header-cell]',
  host: { class: 'll-header-cell', role: 'columnheader' },
})
export class LlHeaderCell extends CdkHeaderCell {}

@Directive({
  selector: 'td[ll-footer-cell]',
  host: { class: 'll-footer-cell' },
})
export class LlFooterCell extends CdkFooterCell {}

@Directive({
  selector: 'td[ll-cell]',
  host: { class: 'll-cell' },
})
export class LlCell extends CdkCell {}

@Directive({
  selector: '[llHeaderRowDef]',
  providers: [{ provide: CdkHeaderRowDef, useExisting: LlHeaderRowDef }],
  inputs: [
    { name: 'columns', alias: 'llHeaderRowDef' },
    { name: 'sticky', alias: 'llHeaderRowDefSticky', transform: booleanAttribute },
  ],
})
export class LlHeaderRowDef extends CdkHeaderRowDef {}

@Directive({
  selector: '[llFooterRowDef]',
  providers: [{ provide: CdkFooterRowDef, useExisting: LlFooterRowDef }],
  inputs: [
    { name: 'columns', alias: 'llFooterRowDef' },
    { name: 'sticky', alias: 'llFooterRowDefSticky', transform: booleanAttribute },
  ],
})
export class LlFooterRowDef extends CdkFooterRowDef {}

@Directive({
  selector: '[llRowDef]',
  providers: [{ provide: CdkRowDef, useExisting: LlRowDef }],
  inputs: [
    { name: 'columns', alias: 'llRowDefColumns' },
    { name: 'when', alias: 'llRowDefWhen' },
  ],
})
export class LlRowDef<T> extends CdkRowDef<T> {}

@Component({
  selector: 'tr[ll-header-row]',
  exportAs: 'llHeaderRow',
  template: CDK_ROW_TEMPLATE,
  imports: [CdkCellOutlet],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [{ provide: CdkHeaderRow, useExisting: LlHeaderRow }],
  host: { class: 'll-header-row', role: 'row' },
})
export class LlHeaderRow extends CdkHeaderRow {}

@Component({
  selector: 'tr[ll-footer-row]',
  exportAs: 'llFooterRow',
  template: CDK_ROW_TEMPLATE,
  imports: [CdkCellOutlet],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [{ provide: CdkFooterRow, useExisting: LlFooterRow }],
  host: { class: 'll-footer-row', role: 'row' },
})
export class LlFooterRow extends CdkFooterRow {}

@Component({
  selector: 'tr[ll-row]',
  exportAs: 'llRow',
  template: CDK_ROW_TEMPLATE,
  imports: [CdkCellOutlet],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [{ provide: CdkRow, useExisting: LlRow }],
  host: { class: 'll-row', role: 'row' },
})
export class LlRow extends CdkRow {}

/** Row shown when no data rows are rendered: `<tr *llNoDataRow>…</tr>`. */
@Directive({
  selector: 'ng-template[llNoDataRow]',
  providers: [{ provide: CdkNoDataRow, useExisting: LlNoDataRow }],
})
export class LlNoDataRow extends CdkNoDataRow {
  override _cellSelector = 'td, ll-cell, [ll-cell], .ll-cell';
  constructor() {
    super();
    this._contentClassNames.push('ll-no-data-row', 'll-row');
    this._cellClassNames.push('ll-cell', 'll-no-data-cell');
  }
}

export const LL_TABLE = [
  LlTable,
  LlCellDef,
  LlHeaderCellDef,
  LlFooterCellDef,
  LlColumnDef,
  LlHeaderCell,
  LlFooterCell,
  LlCell,
  LlHeaderRowDef,
  LlFooterRowDef,
  LlRowDef,
  LlHeaderRow,
  LlFooterRow,
  LlRow,
  LlNoDataRow,
] as const;

/** What `LlTableDataSource` needs from a sort directive (`LlSort` matches it). */
export interface LlTableSort {
  readonly active: Signal<string>;
  readonly direction: Signal<'asc' | 'desc' | ''>;
  readonly sortChange: OutputRef<unknown>;
}

/** What `LlTableDataSource` needs from a paginator (`LlPaginator` matches it). */
export interface LlTablePaginator {
  readonly pageIndex: ModelSignal<number>;
  readonly pageSize: Signal<number>;
  readonly length: ModelSignal<number>;
  readonly page: OutputRef<unknown>;
}

/**
 * Client-side data source with filtering, sorting and paging, like `MatTableDataSource`.
 *
 *   readonly sessions = new LlTableDataSource(SESSIONS);
 *   constructor() { afterNextRender(() => { this.sessions.sort = this.sort(); this.sessions.paginator = this.paginator(); }); }
 */
export class LlTableDataSource<T> extends DataSource<T> {
  private readonly dataStream: BehaviorSubject<T[]>;
  private readonly filterStream = new BehaviorSubject('');
  private readonly renderData = new BehaviorSubject<T[]>([]);
  private readonly internalPageChanges = new Subject<void>();
  private renderSub: Subscription | null = null;
  private _sort: LlTableSort | null = null;
  private _paginator: LlTablePaginator | null = null;

  /** The data after filtering, before sorting and paging. */
  filteredData: T[] = [];

  constructor(initialData: T[] = []) {
    super();
    this.dataStream = new BehaviorSubject(initialData);
    this.updateSubscription();
  }

  get data(): T[] {
    return this.dataStream.value;
  }
  set data(data: T[]) {
    this.dataStream.next(Array.isArray(data) ? data : []);
  }

  /** Text the rows are filtered by (see `filterPredicate`). */
  get filter(): string {
    return this.filterStream.value;
  }
  set filter(filter: string) {
    this.filterStream.next(filter);
  }

  get sort(): LlTableSort | null {
    return this._sort;
  }
  set sort(sort: LlTableSort | null | undefined) {
    this._sort = sort ?? null;
    this.updateSubscription();
  }

  get paginator(): LlTablePaginator | null {
    return this._paginator;
  }
  set paginator(paginator: LlTablePaginator | null | undefined) {
    this._paginator = paginator ?? null;
    this.updateSubscription();
  }

  /** Value a row is sorted by for a column. Numeric strings sort as numbers. */
  sortingDataAccessor = (data: T, column: string): string | number => {
    const value = (data as Record<string, unknown>)[column];
    if (_isNumberValue(value)) {
      const n = Number(value);
      return n < Number.MAX_SAFE_INTEGER ? n : (value as string);
    }
    return value as string;
  };

  sortData = (data: T[], sort: LlTableSort): T[] => {
    const active = sort.active();
    const direction = sort.direction();
    if (!active || !direction) return data;
    return data.sort((a, b) => {
      let valueA: string | number = this.sortingDataAccessor(a, active);
      let valueB: string | number = this.sortingDataAccessor(b, active);
      if (typeof valueA !== typeof valueB) {
        if (typeof valueA === 'number') valueA = String(valueA);
        if (typeof valueB === 'number') valueB = String(valueB);
      }
      let result = 0;
      if (valueA != null && valueB != null) result = valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
      else if (valueA != null) result = 1;
      else if (valueB != null) result = -1;
      return result * (direction === 'asc' ? 1 : -1);
    });
  };

  /** Whether a row matches the filter. Default: any value contains the text, case-insensitively. */
  filterPredicate = (data: T, filter: string): boolean => {
    const needle = filter.trim().toLowerCase();
    return Object.values(data as object).some((value) => `${value}`.toLowerCase().includes(needle));
  };

  connect(): Observable<T[]> {
    if (!this.renderSub) this.updateSubscription();
    return this.renderData;
  }

  disconnect(): void {
    this.renderSub?.unsubscribe();
    this.renderSub = null;
  }

  private updateSubscription(): void {
    const sortChange = this._sort
      ? outputToObservable(this._sort.sortChange).pipe(startWith(null))
      : of(null);
    const pageChange = this._paginator
      ? merge(outputToObservable(this._paginator.page), this.internalPageChanges).pipe(
          startWith(null),
        )
      : of(null);
    const filtered = combineLatest([this.dataStream, this.filterStream]).pipe(
      map(([data]) => this.filterData(data)),
    );
    const ordered = combineLatest([filtered, sortChange]).pipe(
      map(([data]) => (this._sort ? this.sortData(data.slice(), this._sort) : data)),
    );
    const paged = combineLatest([ordered, pageChange]).pipe(map(([data]) => this.pageData(data)));
    this.renderSub?.unsubscribe();
    this.renderSub = paged.subscribe((data) => this.renderData.next(data));
  }

  private filterData(data: T[]): T[] {
    const filter = this.filter;
    this.filteredData = !filter ? data : data.filter((row) => this.filterPredicate(row, filter));
    this.updatePaginator(this.filteredData.length);
    return this.filteredData;
  }

  private pageData(data: T[]): T[] {
    const paginator = this._paginator;
    if (!paginator) return data;
    const start = paginator.pageIndex() * paginator.pageSize();
    return data.slice(start, start + paginator.pageSize());
  }

  private updatePaginator(length: number): void {
    const paginator = this._paginator;
    if (!paginator) return;
    paginator.length.set(length);
    const lastPage = Math.max(Math.ceil(length / paginator.pageSize()) - 1, 0);
    if (paginator.pageIndex() > lastPage) {
      paginator.pageIndex.set(lastPage);
      queueMicrotask(() => this.internalPageChanges.next());
    }
  }
}

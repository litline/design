import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { LlIconButton } from '@litline/design/button';
import { LlIntl, LlOption } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';
import { LlSelect } from '@litline/design/select';

export interface LlPageEvent {
  pageIndex: number;
  previousPageIndex: number;
  pageSize: number;
  length: number;
}

/**
 * Page controls for long lists and tables. Connect it to `LlTableDataSource.paginator`
 * or listen to `(page)`.
 *
 *   <ll-paginator [length]="total" [pageSize]="25" [pageSizeOptions]="[10, 25, 50]" (page)="load($event)" />
 */
@Component({
  selector: 'll-paginator',
  exportAs: 'llPaginator',
  imports: [LlSelect, LlOption, LlIconButton, LlIcon],
  template: `
    @if (!hidePageSize() && sizeOptions().length > 1) {
      <div class="ll-paginator__size">
        <span class="ll-paginator__label" [id]="labelId">{{ intl.itemsPerPage }}</span>
        <ll-select
          class="ll-paginator__select"
          [aria-labelledby]="labelId"
          [value]="pageSize()"
          [disabled]="disabled()"
          (selectionChange)="changePageSize($any($event.value))"
        >
          @for (size of sizeOptions(); track size) {
            <ll-option [value]="size">{{ size }}</ll-option>
          }
        </ll-select>
      </div>
    }
    <div class="ll-paginator__range" aria-live="polite">
      {{ intl.rangeLabel(pageIndex(), pageSize(), length()) }}
    </div>
    <div class="ll-paginator__nav">
      @if (showFirstLastButtons()) {
        <button
          ll-icon-button="text"
          size="sm"
          type="button"
          [attr.aria-label]="intl.firstPage"
          [disabled]="disabled() || !hasPrevious()"
          (click)="firstPage()"
        >
          <ll-icon>first_page</ll-icon>
        </button>
      }
      <button
        ll-icon-button="text"
        size="sm"
        type="button"
        [attr.aria-label]="intl.previousPage"
        [disabled]="disabled() || !hasPrevious()"
        (click)="previousPage()"
      >
        <ll-icon>chevron_left</ll-icon>
      </button>
      <button
        ll-icon-button="text"
        size="sm"
        type="button"
        [attr.aria-label]="intl.nextPage"
        [disabled]="disabled() || !hasNext()"
        (click)="nextPage()"
      >
        <ll-icon>chevron_right</ll-icon>
      </button>
      @if (showFirstLastButtons()) {
        <button
          ll-icon-button="text"
          size="sm"
          type="button"
          [attr.aria-label]="intl.lastPage"
          [disabled]="disabled() || !hasNext()"
          (click)="lastPage()"
        >
          <ll-icon>last_page</ll-icon>
        </button>
      }
    </div>
  `,
  styleUrl: 'paginator.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-paginator', role: 'group' },
})
export class LlPaginator {
  protected readonly intl = inject(LlIntl);
  protected readonly labelId = inject(_IdGenerator).getId('ll-paginator-label-');

  readonly pageIndex = model(0);
  readonly pageSize = model(10);
  /** Total number of items. A connected `LlTableDataSource` keeps it up to date. */
  readonly length = model(0);
  readonly pageSizeOptions = input<readonly number[]>([]);
  readonly hidePageSize = input(false, { transform: booleanAttribute });
  readonly showFirstLastButtons = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly page = output<LlPageEvent>();

  protected readonly sizeOptions = computed(() =>
    [...new Set([...this.pageSizeOptions(), this.pageSize()])].sort((a, b) => a - b),
  );
  readonly numberOfPages = computed(() =>
    this.pageSize() ? Math.ceil(this.length() / this.pageSize()) : 0,
  );
  readonly hasPrevious = computed(() => this.pageIndex() >= 1 && this.pageSize() !== 0);
  readonly hasNext = computed(
    () => this.pageIndex() < this.numberOfPages() - 1 && this.pageSize() !== 0,
  );

  firstPage(): void {
    if (this.hasPrevious()) this.goTo(0);
  }
  previousPage(): void {
    if (this.hasPrevious()) this.goTo(this.pageIndex() - 1);
  }
  nextPage(): void {
    if (this.hasNext()) this.goTo(this.pageIndex() + 1);
  }
  lastPage(): void {
    if (this.hasNext()) this.goTo(this.numberOfPages() - 1);
  }

  /** Changes the page size and keeps the first visible item on screen. */
  changePageSize(size: number): void {
    const firstItem = this.pageIndex() * this.pageSize();
    const previousPageIndex = this.pageIndex();
    this.pageSize.set(size);
    this.pageIndex.set(Math.floor(firstItem / size) || 0);
    this.emit(previousPageIndex);
  }

  private goTo(index: number): void {
    const previousPageIndex = this.pageIndex();
    this.pageIndex.set(index);
    this.emit(previousPageIndex);
  }

  private emit(previousPageIndex: number): void {
    this.page.emit({
      pageIndex: this.pageIndex(),
      previousPageIndex,
      pageSize: this.pageSize(),
      length: this.length(),
    });
  }
}

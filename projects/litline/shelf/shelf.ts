import { _IdGenerator } from '@angular/cdk/a11y';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { LlIconButton } from '@litline/design/button';
import { LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';

/**
 * Row of things that goes on to the side, with a name. Set `--ll-shelf-item` to change their width,
 * and `--ll-shelf-bleed` to the padding of the page for the row to reach the edge of the screen.
 *
 *   <ll-shelf label="Just in">
 *     <a llShelfAside routerLink="/new">See all</a>
 *     @for (album of albums(); track album.id) {
 *       <a ll-cover-tile [name]="album.name" [routerLink]="album.url"></a>
 *     }
 *   </ll-shelf>
 */
@Component({
  selector: 'll-shelf',
  exportAs: 'llShelf',
  imports: [LlIcon, LlIconButton],
  template: `
    <div class="ll-shelf__header">
      <h2 class="ll-shelf__label" [id]="labelId">{{ label() }}</h2>
      <ng-content select="[llShelfAside]" />
      @if (!(atStart() && atEnd())) {
        <span class="ll-shelf__arrows">
          <button
            type="button"
            ll-icon-button="text"
            size="sm"
            [attr.aria-label]="intl.scrollBack"
            [disabled]="atStart()"
            (click)="scroll(-1)"
          >
            <ll-icon>chevron_left</ll-icon>
          </button>
          <button
            type="button"
            ll-icon-button="text"
            size="sm"
            [attr.aria-label]="intl.scrollForward"
            [disabled]="atEnd()"
            (click)="scroll(1)"
          >
            <ll-icon>chevron_right</ll-icon>
          </button>
        </span>
      }
    </div>
    <div
      #row
      class="ll-shelf__row"
      role="group"
      [attr.aria-labelledby]="labelId"
      (scroll)="measure()"
    >
      <ng-content />
    </div>
  `,
  styleUrl: 'shelf.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-shelf' },
})
export class LlShelf {
  protected readonly intl = inject(LlIntl);
  protected readonly labelId = inject(_IdGenerator).getId('ll-shelf-');
  private readonly row = viewChild.required<ElementRef<HTMLElement>>('row');

  readonly label = input.required<string>();

  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(true);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const row = this.row().nativeElement;
      const resizes = new ResizeObserver(() => this.measure());
      // Things can also come later, or change their width.
      const changes = new MutationObserver(() => this.measure());
      resizes.observe(row);
      changes.observe(row, { childList: true });
      destroyRef.onDestroy(() => {
        resizes.disconnect();
        changes.disconnect();
      });
      this.measure();
    });
  }

  /** Moves almost a whole row: the last one that was seen is still there. */
  protected scroll(way: 1 | -1): void {
    const row = this.row().nativeElement;
    const rtl = getComputedStyle(row).direction === 'rtl' ? -1 : 1;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollBy({
      left: way * rtl * row.clientWidth * 0.8,
      behavior: still ? 'auto' : 'smooth',
    });
  }

  protected measure(): void {
    const row = this.row().nativeElement;
    // From right to left the browser counts down from 0.
    const from = Math.abs(row.scrollLeft);
    this.atStart.set(from < 2);
    this.atEnd.set(from + row.clientWidth > row.scrollWidth - 2);
  }
}

/** Link or button next to the name of a shelf. */
@Directive({ selector: '[llShelfAside]', host: { class: 'll-shelf__aside' } })
export class LlShelfAside {}

export const LL_SHELF = [LlShelf, LlShelfAside] as const;

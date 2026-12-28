import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { coverGrooves } from './grooves';

/** Ms until which an image was already in the browser, and nobody has seen its place empty. */
const INSTANT = 80;

export type LlCoverShape = 'square' | 'round';

/**
 * Cover of a record, or the photo of an artist with `shape="round"`. Without an image, or if it does
 * not load, it draws the grooves of its name.
 *
 *   <ll-cover src="/covers/12?size=96" name="Night shift" size="48" />
 */
@Component({
  selector: 'll-cover',
  exportAs: 'llCover',
  template: `
    @if (shownSrc(); as src) {
      <img
        alt=""
        [loading]="loading()"
        decoding="async"
        draggable="false"
        [src]="src"
        (load)="arrive($event)"
        (error)="failed.set(true)"
      />
    } @else {
      <svg viewBox="0 0 100 100" focusable="false" aria-hidden="true">
        @for (groove of grooves(); track $index) {
          <path [attr.d]="groove" />
        }
      </svg>
    }
  `,
  styleUrl: 'cover.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"ll-cover ll-cover--" + shape()',
    '[style.width.px]': 'size()',
    '[attr.role]': 'ariaLabel() ? "img" : null',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-hidden]': 'ariaLabel() ? null : "true"',
  },
})
export class LlCover {
  readonly src = input<string | null | undefined>(null);
  /** Decides the drawing when there is no image. */
  readonly name = input('');
  readonly shape = input<LlCoverShape>('square');
  /** Side in px. Without it, it takes the width of its container. */
  readonly size = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) => (v == null || v === '' ? undefined : numberAttribute(v)),
  });
  /** `eager` for the one that is about to be seen, as at a side of `ll-swipe`. */
  readonly loading = input<'lazy' | 'eager'>('lazy');
  /** Only when no text next to it says what it is. */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  private readonly born = Date.now();

  // Another image is another chance.
  protected readonly failed = linkedSignal({ source: this.src, computation: () => false });
  protected readonly shownSrc = computed(() => (this.failed() ? null : this.src()));
  protected readonly grooves = computed(() => coverGrooves(this.name()));

  /** One that took its time does not appear all at once. */
  protected arrive({ target }: Event): void {
    if (Date.now() - this.born > INSTANT) {
      (target as HTMLImageElement).animate?.(
        { opacity: [0, 1] },
        { duration: 200, easing: 'ease-out' },
      );
    }
  }
}

/**
 * Record or artist in a grid or a shelf. The record comes out of its cover to look at it, and stays
 * out while it is `active`.
 *
 *   <a ll-cover-tile name="Night shift" line="Marea Baja · 2024" src="/covers/12"
 *      [active]="playing() === 12" routerLink="/artists/3/12"></a>
 */
@Component({
  selector: 'a[ll-cover-tile], button[ll-cover-tile]',
  exportAs: 'llCoverTile',
  imports: [LlCover],
  template: `
    <span class="ll-cover-tile__art">
      <ll-cover [src]="src()" [name]="name()" [shape]="shape()" />
    </span>
    <span class="ll-cover-tile__name">{{ name() }}</span>
    @if (line()) {
      <span class="ll-cover-tile__line">{{ line() }}</span>
    }
    <ng-content />
  `,
  styleUrl: 'cover.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"ll-cover-tile ll-cover-tile--" + shape()',
    '[class.ll-cover-tile--active]': 'active()',
  },
})
export class LlCoverTile {
  readonly name = input.required<string>();
  /** Second line: the artist, the year, how many songs. */
  readonly line = input('');
  readonly src = input<string | null | undefined>(null);
  readonly shape = input<LlCoverShape>('square');
  /** It is what plays now. */
  readonly active = input(false, { transform: booleanAttribute });
}

export const LL_COVER = [LlCover, LlCoverTile] as const;

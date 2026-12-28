import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  TemplateRef,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

export type LlSwipeSide = 'next' | 'previous';

export interface LlSwipeContext<T> {
  $implicit: T;
  /** `false` in the ones at the sides, which are only seen while they arrive. */
  current: boolean;
}

/** From where it is a drag and not a press, in px. Then it belongs to one axis until the end. */
const DRAG = 10;
/** Part of the width that is enough to change, however slow. */
const FAR = 0.3;
/** Px per ms that are enough to change, however short. */
const FAST = 0.3;
/** What the finger did before this many ms does not say how fast it goes now. */
const RECENT = 90;
/** Ms it takes to arrive. After a throw, as many as it needs to go on as fast as the finger. */
const SLOWEST = 380;
const QUICKEST = 180;
/** Leaves at once and brakes: `--ll-motion-glide`. The number is how fast it begins. */
const GLIDE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const GLIDE_START = 4.5;

interface Pane<T> {
  readonly id: number;
  /** -1, 0 or 1: at which side of the current one it is. */
  readonly slot: number;
  readonly item: T;
}
interface State<T> {
  readonly panes: readonly Pane<T>[];
  readonly last: number;
  /** How many places everything has moved. */
  readonly shift: number;
  /** Nobody had it at a side: it did not come from anywhere. */
  readonly jumped: boolean;
}

/** What is drawn for each one. The value is only for its type: `[llSwipePane]="song()"`. */
@Directive({ selector: 'ng-template[llSwipePane]' })
export class LlSwipePane<T> {
  readonly like = input<T>(undefined, { alias: 'llSwipePane' });
  readonly template = inject<TemplateRef<LlSwipeContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: LlSwipePane<T>,
    _context: unknown,
  ): _context is LlSwipeContext<NonNullable<T>> {
    return true;
  }
}

/**
 * One thing of a row, with the next one and the one before at its sides. A finger drags it, and sees
 * what comes before letting go. It also slides when `current` becomes one of the two for any other
 * reason: a button, or a song that ends.
 *
 *   <ll-swipe [previous]="before()" [current]="song()" [next]="after()" [key]="idOf" (swiped)="go($event)">
 *     <ng-template [llSwipePane]="song()" let-song>
 *       <ll-cover [src]="song.cover" [name]="song.album" loading="eager" />
 *     </ng-template>
 *   </ll-swipe>
 *
 * It changes nothing by itself: `swiped` says what was asked for, and if `current` stays the same it
 * goes back. Not everybody can drag, so there have to be buttons that do the same.
 */
@Component({
  selector: 'll-swipe',
  exportAs: 'llSwipe',
  imports: [NgTemplateOutlet],
  template: `
    <div #rail class="ll-swipe__rail">
      @for (pane of state().panes; track pane.id) {
        <div
          class="ll-swipe__pane"
          [class.ll-swipe__pane--new]="state().jumped && !pane.slot"
          [style.--ll-swipe-slot]="pane.slot"
          [attr.inert]="pane.slot ? '' : null"
          [attr.aria-hidden]="pane.slot ? 'true' : null"
        >
          <ng-container
            [ngTemplateOutlet]="drawn().template"
            [ngTemplateOutletContext]="{ $implicit: pane.item, current: !pane.slot }"
          />
        </div>
      }
    </div>
  `,
  styleUrl: 'swipe.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-swipe', '[class.ll-swipe--disabled]': 'disabled()' },
})
export class LlSwipe<T> {
  readonly current = input.required<T>();
  /** Without one, that side only gives a little. */
  readonly next = input<T | null>();
  readonly previous = input<T | null>();
  /** What makes it the same one. By default, the object itself. */
  readonly key = input<(item: T) => unknown>((item) => item);
  /** It cannot be dragged. It still slides when it changes. */
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly swiped = output<LlSwipeSide>();

  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly rail = viewChild.required<ElementRef<HTMLElement>>('rail');
  protected readonly drawn = contentChild.required(LlSwipePane<T>);

  protected readonly state = linkedSignal<
    { items: (T | null | undefined)[]; key: (item: T) => unknown },
    State<T>
  >({
    source: () => ({ items: [this.previous(), this.current(), this.next()], key: this.key() }),
    computation: ({ items, key }, before) => {
      const old = before?.value.panes ?? [];
      const now = key(items[1] as T);
      const same = old.filter(({ item }) => key(item) === now);
      // In a row of two the same one is at both sides
      const from =
        same.find(({ slot }) => !slot) ?? same.find(({ slot }) => slot === this.heading) ?? same[0];
      let last = before?.value.last ?? 0;
      const panes = items.flatMap((item, index) => {
        if (item === null || item === undefined) return [];
        const slot = index - 1;
        // It is the same element in another place: its image is already there
        const kept =
          from && old.find((one) => one.slot === slot + from.slot && key(one.item) === key(item));
        return [{ id: kept?.id ?? ++last, slot, item }];
      });
      return { panes, last, shift: from?.slot ?? 0, jumped: !!old.length && !from };
    },
  });

  /** Where the last finger wanted to go: 1 is the next one. */
  private heading = 1;
  /** Px from its place while somebody drags it. */
  private offset = 0;
  /** Px per ms it was let go at. */
  private speed = 0;
  private slide?: Animation;

  constructor() {
    // What was at a side is in the middle now: it goes on from where it was seen
    afterRenderEffect({
      mixedReadWrite: () => {
        const { shift } = this.state();
        if (!shift) return;
        this.offset = this.place() + shift * this.span();
        this.settle();
      },
    });
    const listeners = new AbortController();
    inject(DestroyRef).onDestroy(() => {
      listeners.abort();
      this.slide?.cancel();
    });
    // By hand: they come many times per second, and there is nothing to check after them
    afterNextRender(() => this.listen(listeners.signal));
  }

  private listen(signal: AbortSignal): void {
    const { host } = this;
    let start: { id: number; x: number; y: number; offset: number } | undefined;
    let dragged = false;
    let trail: { x: number; at: number }[] = [];
    const end = () => {
      start = undefined;
      dragged = false;
      host.classList.remove('ll-swipe--dragged');
    };

    host.addEventListener(
      'pointerdown',
      ({ pointerId, pointerType, clientX, clientY }) => {
        // With a mouse, dragging selects the text.
        if (pointerType === 'mouse' || this.disabled() || start) return;
        // It may still be arriving: the finger stops it there
        this.move(this.place());
        start = { id: pointerId, x: clientX, y: clientY, offset: this.offset };
        trail = [];
      },
      { signal },
    );
    host.addEventListener(
      'pointermove',
      ({ pointerId, clientX, clientY, timeStamp }) => {
        if (start?.id !== pointerId) return;
        if (!dragged) {
          const across = Math.abs(clientX - start.x);
          const along = Math.abs(clientY - start.y);
          if (Math.max(across, along) < DRAG) return;
          if (along > across) {
            // It is for the page, also if it turns later
            end();
            this.speed = 0;
            this.settle();
            return;
          }
          dragged = true;
          // Without the jump of what it took to know it
          start.x = clientX;
          // From here on, letting it go is not a press on what is under the finger.
          host.setPointerCapture?.(pointerId);
          host.classList.add('ll-swipe--dragged');
        }
        trail = [
          ...trail.filter(({ at }) => timeStamp - at < RECENT),
          { x: clientX, at: timeStamp },
        ];
        this.move(this.reach(start.offset + clientX - start.x));
      },
      { signal },
    );
    host.addEventListener(
      'pointerup',
      ({ pointerId, clientX, timeStamp }) => {
        if (start?.id !== pointerId) return;
        const moved = clientX - start.x;
        const first = trail.find(({ at }) => timeStamp - at < RECENT);
        this.speed = dragged && first ? (clientX - first.x) / Math.max(1, timeStamp - first.at) : 0;
        const side = dragged ? this.asked(moved) : undefined;
        end();
        if (side) {
          this.heading = side === 'next' ? 1 : -1;
          this.swiped.emit(side);
        }
        // Whoever listens may have changed nothing, and then it goes back
        afterNextRender({ read: () => !start && this.settle() }, { injector: this.injector });
      },
      { signal },
    );
    // The system took it, to scroll or to go back: nobody has asked for anything
    host.addEventListener(
      'pointercancel',
      ({ pointerId }) => {
        if (start?.id !== pointerId) return;
        end();
        this.speed = 0;
        this.settle();
      },
      { signal },
    );
  }

  private asked(moved: number): LlSwipeSide | undefined {
    const fast = Math.abs(this.speed) >= FAST;
    // Thrown back to where it was
    if (fast && this.speed * moved <= 0) return undefined;
    const towards = fast ? this.speed : this.offset;
    if (!fast && Math.abs(towards) < this.span() * FAR) return undefined;
    const side = towards < 0 ? 'next' : 'previous';
    return this[side]() == null ? undefined : side;
  }

  /** One place at most, and only a little where there is nothing. */
  private reach(offset: number): number {
    const span = this.span();
    const side = offset < 0 ? this.next() : this.previous();
    const far = Math.abs(offset);
    return (
      Math.sign(offset) *
      (side == null ? span * 0.4 * (1 - 1 / ((far * 0.55) / (span || 1) + 1)) : Math.min(far, span))
    );
  }

  /** From the middle of one to the middle of the next one. */
  private span(): number {
    return this.host.clientWidth + (parseFloat(getComputedStyle(this.host).columnGap) || 0);
  }

  /** Where it is seen, also half way of a slide. */
  private place(): number {
    return this.slide?.playState === 'running'
      ? parseFloat(getComputedStyle(this.rail().nativeElement).translate) || 0
      : this.offset;
  }

  private move(offset: number): void {
    this.slide?.cancel();
    this.offset = offset;
    this.rail().nativeElement.style.translate = offset ? `${offset}px` : '';
  }

  private settle(): void {
    const from = this.offset;
    if (!from) return;
    this.move(0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const needed = (GLIDE_START * Math.abs(from)) / Math.abs(this.speed || 0.001);
    this.slide = this.rail().nativeElement.animate?.(
      [{ translate: `${from}px` }, { translate: '0px' }],
      { duration: Math.min(SLOWEST, Math.max(QUICKEST, needed)), easing: GLIDE },
    );
    this.speed = 0;
  }
}

export const LL_SWIPE = [LlSwipe, LlSwipePane] as const;

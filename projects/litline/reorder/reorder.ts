import { LiveAnnouncer } from '@angular/cdk/a11y';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  Directive,
  ElementRef,
  inject,
  Injector,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';

/** Places of the list, from 0. `moveItemInArray` of the CDK takes them as they are. */
export interface LlReorderEvent {
  readonly from: number;
  readonly to: number;
}

@Component({
  template: '',
  styleUrl: 'reorder.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without it Angular takes every style loader for the same component, and only loads the first
  host: { 'll-reorder-styles': '' },
})
export class _LlReorderStyles {}

/** Row of an `llReorder`. */
@Directive({
  selector: '[llReorderItem]',
  exportAs: 'llReorderItem',
  hostDirectives: [{ directive: CdkDrag, inputs: ['cdkDragDisabled: llReorderItemDisabled'] }],
  host: { class: 'll-reorder-item' },
})
export class LlReorderItem {
  readonly drag = inject(CdkDrag);

  constructor() {
    this.drag.lockAxis = 'y';
    // Next to the others, so it keeps their colors, also inside the glass.
    this.drag.previewContainer = 'parent';
  }
}

/**
 * List that people put in order, dragging a row by its handle or with the arrows of the keyboard on it.
 *
 *   <ol ll-track-list llReorder (reordered)="move($event)">
 *     @for (song of songs(); track song.id) {
 *       <li ll-track llReorderItem [name]="song.name">
 *         <button llReorderHandle llTrackStart></button>
 *       </li>
 *     }
 *   </ol>
 *
 * The list does not change by itself: `reordered` says what moved. Use an unique `track`, so that
 * the row is the same one after moving.
 */
@Directive({
  selector: '[llReorder]',
  exportAs: 'llReorder',
  hostDirectives: [{ directive: CdkDropList, inputs: ['cdkDropListDisabled: llReorderDisabled'] }],
  host: { class: 'll-reorder' },
})
export class LlReorder {
  private readonly announcer = inject(LiveAnnouncer);
  private readonly intl = inject(LlIntl);
  private readonly injector = inject(Injector);
  readonly list = inject(CdkDropList);
  private readonly items = contentChildren(LlReorderItem, { descendants: true });

  readonly reordered = output<LlReorderEvent>();

  constructor() {
    inject(_CdkPrivateStyleLoader).load(_LlReorderStyles);
    this.list.dropped.subscribe(({ previousIndex, currentIndex }: CdkDragDrop<unknown>) => {
      if (previousIndex !== currentIndex) {
        this.reordered.emit({ from: previousIndex, to: currentIndex });
      }
    });
  }

  /** Moves a row one place. The focus goes with it. */
  step(item: LlReorderItem, by: 1 | -1, handle: HTMLElement): void {
    const from = this.items().indexOf(item);
    const to = from + by;
    if (this.list.disabled || from < 0 || to < 0 || to >= this.items().length) return;
    this.reordered.emit({ from, to });
    this.announcer.announce(this.intl.movedTo(to + 1, this.items().length));
    // The browser takes the focus away from what moves in the page.
    afterNextRender(() => handle.focus(), { injector: this.injector });
  }
}

/** What a row is moved with. It needs no content. */
@Component({
  selector: 'button[llReorderHandle]',
  imports: [LlIcon],
  template: '<ll-icon>drag_indicator</ll-icon>',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [CdkDragHandle],
  host: {
    type: 'button',
    class: 'll-reorder-handle',
    '[attr.aria-label]': 'intl.reorder',
    '(keydown.arrowup)': 'step($event, -1)',
    '(keydown.arrowdown)': 'step($event, 1)',
  },
})
export class LlReorderHandle {
  protected readonly intl = inject(LlIntl);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly list = inject(LlReorder);
  private readonly item = inject(LlReorderItem);

  protected step(event: Event, by: 1 | -1): void {
    event.preventDefault();
    this.list.step(this.item, by, this.element);
  }
}

export const LL_REORDER = [LlReorder, LlReorderItem, LlReorderHandle] as const;

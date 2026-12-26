import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { LlColor, llColorClass } from '@litline/design/core';

/**
 * - `raised`: sheet that rests on the case (default).
 * - `glass`: the dark viewer with a corner cut off, for data and codes.
 * - `outlined`: only a fine line around it.
 */
export type LlCardAppearance = 'raised' | 'glass' | 'outlined';

/**
 * Sheet that groups related content.
 *
 *   <ll-card>
 *     <ll-card-header><ll-spark /> Uploads <span llCardMeta>3 files</span></ll-card-header>
 *     <ll-card-content>
 *       <h2 llCardTitle>Summer in Naoshima</h2>
 *       <p llCardSubtitle>…</p>
 *     </ll-card-content>
 *     <ll-card-actions align="end"><button ll-button>Share</button></ll-card-actions>
 *   </ll-card>
 */
@Component({
  selector: 'll-card, a[ll-card], button[ll-card]',
  exportAs: 'llCard',
  template: '<ng-content />',
  styleUrl: 'card.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"ll-card ll-card--" + appearance()',
    '[class.ll-card--interactive]': 'interactive()',
  },
})
export class LlCard {
  readonly appearance = input<LlCardAppearance>('raised');
  /** Hover, focus and press feedback for clickable cards. Implied on `a` and `button` hosts. */
  readonly interactive = input(false, { transform: booleanAttribute });
}

/** First line of a card. With a color, a lit line runs along the top edge. */
@Component({
  selector: 'll-card-header',
  template: '<ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class LlCardHeader {
  readonly color = input<LlColor | null>(null);
  protected readonly classes = computed(() => {
    const color = this.color();
    return `ll-card-header ${color ? `ll-card-header--colored ${llColorClass(color)}` : ''}`;
  });
}

/** Main body of a card. */
@Directive({ selector: 'll-card-content', host: { class: 'll-card-content' } })
export class LlCardContent {}

/** Bottom strip with the card actions. */
@Directive({
  selector: 'll-card-actions',
  host: { '[class]': '"ll-card-actions ll-card-actions--" + align()' },
})
export class LlCardActions {
  readonly align = input<'start' | 'end' | 'between'>('end');
}

/** Headline of a card. */
@Directive({ selector: '[llCardTitle], ll-card-title', host: { class: 'll-card-title' } })
export class LlCardTitle {}

/** Supporting text under the title. */
@Directive({ selector: '[llCardSubtitle], ll-card-subtitle', host: { class: 'll-card-subtitle' } })
export class LlCardSubtitle {}

/** Right-aligned metadata inside a card header (`3 files`, `14:52`). */
@Directive({ selector: '[llCardMeta]', host: { class: 'll-card-meta' } })
export class LlCardMeta {}

export const LL_CARD = [
  LlCard,
  LlCardHeader,
  LlCardContent,
  LlCardActions,
  LlCardTitle,
  LlCardSubtitle,
  LlCardMeta,
] as const;

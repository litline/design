import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
  ViewEncapsulation,
} from '@angular/core';
import { LlHue } from '@litline/design/core';
import { LlRule } from './rule';

/**
 * Card of a folder that is a rule, drawn with that rule.
 *
 *   <a ll-folder name="Travel" [count]="1284" description="photo and travel"
 *      [all]="[['blue'], ['blue']]" routerLink="/folders/12"></a>
 */
@Component({
  selector: 'a[ll-folder], button[ll-folder]',
  exportAs: 'llFolder',
  imports: [LlRule],
  template: `
    <ll-rule [all]="all()" [none]="none()" />
    <span class="ll-folder__caption">
      <span class="ll-folder__name">{{ name() }}</span>
      @if (countText()) {
        <span class="ll-folder__count">{{ countText() }}</span>
      }
      @if (description()) {
        <span class="ll-folder__description">{{ description() }}</span>
      }
      <ng-content />
    </span>
  `,
  styleUrl: 'folder.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-folder' },
})
export class LlFolder {
  private readonly locale = inject(LOCALE_ID);

  readonly name = input.required<string>();
  /** The rule in words. The drawing alone does not explain it to everyone. */
  readonly description = input('');
  readonly count = input<number | string | null>(null);
  /** See `ll-rule`. */
  readonly all = input<readonly (readonly LlHue[])[]>([]);
  readonly none = input<readonly LlHue[]>([]);

  protected readonly countText = computed(() => {
    const count = this.count();
    return typeof count === 'number'
      ? new Intl.NumberFormat(this.locale, { useGrouping: true }).format(count)
      : count;
  });
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { LlHue } from '@litline/design/core';

/** More lines than these would only be noise. */
const MAX_LINES = 5;

/**
 * Drawing of a rule on the viewer: one line per condition that has to be met, with the colors of
 * its tags, and a dotted line when something is left out. Several colors in a line mean "any of
 * these". Decorative: write the rule next to it.
 *
 *   photo, and 2025 or 2026, but not work
 *   <ll-rule [all]="[['blue'], ['orange', 'yellow']]" [none]="['gray']" />
 */
@Component({
  selector: 'll-rule',
  template: `
    @for (line of lines(); track $index) {
      <span class="ll-rule__line">
        @for (color of line; track $index) {
          <i [style.background]="'var(--ll-' + color + ')'"></i>
        }
      </span>
    }
    @if (none().length || !all().length) {
      <span class="ll-rule__line ll-rule__line--none"></span>
    }
  `,
  styleUrl: 'folder.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': '"ll-rule ll-rule--" + size()', 'aria-hidden': 'true' },
})
export class LlRule {
  /** One entry per condition that must be met. Several hues in one mean "any of these". */
  readonly all = input<readonly (readonly LlHue[])[]>([]);
  /** What the rule leaves out. Any number of them is drawn as one dotted line. */
  readonly none = input<readonly LlHue[]>([]);
  /** `sm` works as an icon in lists and trees. */
  readonly size = input<'sm' | 'md'>('md');

  protected readonly lines = computed(() =>
    this.all().slice(0, MAX_LINES - (this.none().length ? 1 : 0)),
  );
}

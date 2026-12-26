import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

/** Fine line between sections. */
@Component({
  selector: 'll-divider',
  template: '',
  styles: `
    .ll-divider {
      display: block;
      margin: 0;
      border-top: 1px solid var(--ll-seam);
    }
    .ll-divider--strong {
      border-color: var(--ll-rule);
    }
    .ll-divider--vertical {
      align-self: stretch;
      border-top: 0;
      border-inline-start: 1px solid var(--ll-seam);
    }
    .ll-divider--vertical.ll-divider--strong {
      border-color: var(--ll-rule);
    }
    .ll-divider--inset {
      margin-inline-start: var(--ll-space-2xl);
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'separator',
    class: 'll-divider',
    '[attr.aria-orientation]': 'vertical() ? "vertical" : "horizontal"',
    '[class.ll-divider--vertical]': 'vertical()',
    '[class.ll-divider--inset]': 'inset()',
    '[class.ll-divider--strong]': 'strong()',
  },
})
export class LlDivider {
  readonly vertical = input(false, { transform: booleanAttribute });
  readonly inset = input(false, { transform: booleanAttribute });
  /** Uses the stronger line, `--ll-rule`. */
  readonly strong = input(false, { transform: booleanAttribute });
}

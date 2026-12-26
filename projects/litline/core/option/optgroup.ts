import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { LL_OPTGROUP } from './option';

/** Groups options under a label. */
@Component({
  selector: 'll-optgroup',
  exportAs: 'llOptgroup',
  template: `
    <span class="ll-optgroup__label" [id]="labelId" role="presentation">{{ label() }}</span>
    <ng-content select="ll-option" />
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: LL_OPTGROUP, useExisting: LlOptgroup }],
  host: {
    role: 'group',
    class: 'll-optgroup',
    '[attr.aria-labelledby]': 'labelId',
    '[attr.aria-disabled]': 'disabled()',
  },
})
export class LlOptgroup {
  readonly label = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly labelId = inject(_IdGenerator).getId('ll-optgroup-label-');
}

import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { _LlButtonStyles, LlButtonAppearance, llButtonClasses } from '@litline/design/button';
import { LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';

/**
 * Button that reveals or hides a password input.
 *
 *   <input llInput mono type="password" #secret />
 *   <button llPasswordToggle llFieldAction [for]="secret"></button>
 */
@Component({
  selector: 'button[llPasswordToggle]',
  exportAs: 'llPasswordToggle',
  imports: [LlIcon],
  template: `<ll-icon>{{ visible() ? 'visibility_off' : 'visibility' }}</ll-icon>`,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    '[class]': 'classes()',
    '[attr.aria-label]': 'visible() ? intl.hidePassword : intl.showPassword',
    '[attr.aria-pressed]': 'visible()',
    '[attr.aria-controls]': 'for().id || null',
    '(click)': 'toggle()',
  },
})
export class LlPasswordToggle {
  protected readonly intl = inject(LlIntl);

  /** The password input to control. */
  readonly for = input.required<HTMLInputElement>();
  readonly appearance = input<LlButtonAppearance>('text');
  readonly visible = signal(false);

  protected readonly classes = computed(() =>
    llButtonClasses({ appearance: this.appearance(), icon: true }),
  );

  constructor() {
    inject(_CdkPrivateStyleLoader).load(_LlButtonStyles);
  }

  toggle(): void {
    const visible = !this.visible();
    this.visible.set(visible);
    this.for().type = visible ? 'text' : 'password';
  }
}

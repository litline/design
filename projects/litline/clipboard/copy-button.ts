import { Clipboard } from '@angular/cdk/clipboard';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  _LlButtonStyles,
  LlButtonAppearance,
  llButtonClasses,
  LlButtonSize,
} from '@litline/design/button';
import { LlColor, LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';

/**
 * Button that copies text to the clipboard and confirms with a check mark.
 * Without content it renders as an icon button.
 *
 *   <button [llCopyButton]="seed" llFieldAction></button>
 *   <button [llCopyButton]="codes.join('\n')" appearance="filled">Copy All Codes</button>
 */
@Component({
  selector: 'button[llCopyButton]',
  exportAs: 'llCopyButton',
  imports: [LlIcon],
  template: `
    <ll-icon>{{ copied() ? 'check' : 'content_copy' }}</ll-icon>
    <span #label class="ll-copy-button__label"><ng-content /></span>
  `,
  styles: `
    .ll-copy-button__label:empty {
      display: none;
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    '[class]': 'classes()',
    '[attr.aria-label]': 'hasLabel() ? null : copied() ? intl.copied : intl.copy',
    '(click)': 'copy()',
  },
})
export class LlCopyButton {
  protected readonly intl = inject(LlIntl);
  private readonly clipboard = inject(Clipboard);

  /** Text to copy. */
  readonly text = input.required<string>({ alias: 'llCopyButton' });
  readonly appearance = input<LlButtonAppearance>('outlined');
  readonly color = input<LlColor | null>(null);
  readonly size = input<LlButtonSize>('md');
  /** How long the confirmation stays, in ms. */
  readonly feedbackDuration = input(1500, { transform: numberAttribute });
  /** Emits whether the copy succeeded. */
  readonly copiedChange = output<boolean>({ alias: 'copied' });

  readonly copied = signal(false);
  protected readonly hasLabel = signal(false);
  private readonly label = viewChild.required<ElementRef<HTMLElement>>('label');
  private timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly classes = computed(
    () =>
      llButtonClasses({
        appearance: this.appearance(),
        color: this.color(),
        size: this.size(),
        icon: !this.hasLabel(),
      }) + ' ll-copy-button',
  );

  constructor() {
    inject(_CdkPrivateStyleLoader).load(_LlButtonStyles);
    afterNextRender(() => this.hasLabel.set(!!this.label().nativeElement.textContent?.trim()));
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  copy(): void {
    const success = this.clipboard.copy(this.text());
    this.copiedChange.emit(success);
    if (!success) return;
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), this.feedbackDuration());
  }
}

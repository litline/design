import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { LlColor, llColorClass, LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';

const DEFAULT_ICONS: Record<LlColor, string> = {
  app: 'info',
  info: 'info',
  warning: 'warning',
  success: 'check_circle',
  error: 'error',
  neutral: 'info',
};

/**
 * Inline banner that states the issue and the next action.
 *
 *   <ll-alert color="error" heading="Wrong password" dismissible>
 *     That password does not match this email. Try again or reset it.
 *   </ll-alert>
 */
@Component({
  selector: 'll-alert',
  exportAs: 'llAlert',
  imports: [LlIcon],
  template: `
    @if (iconName()) {
      <ll-icon class="ll-alert__icon" [size]="18">{{ iconName() }}</ll-icon>
    }
    <div class="ll-alert__body">
      @if (heading()) {
        <span class="ll-alert__heading">{{ heading() }}</span>
      }
      <div class="ll-alert__text"><ng-content /></div>
    </div>
    <ng-content select="[llAlertAction]" />
    @if (dismissible()) {
      <button
        type="button"
        class="ll-alert__close"
        [attr.aria-label]="intl.dismiss"
        (click)="dismiss()"
      >
        <ll-icon [size]="18">close</ll-icon>
      </button>
    }
  `,
  styleUrl: 'alert.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"ll-alert " + colorClass()',
    '[attr.role]': 'color() === "error" || color() === "warning" ? "alert" : "status"',
    '[hidden]': 'dismissed()',
  },
})
export class LlAlert {
  protected readonly intl = inject(LlIntl);

  readonly color = input<LlColor>('info');
  /** Heading, e.g. `Not enough space`. */
  readonly heading = input('');
  /** Material Symbols name. Defaults to one per color; pass `''` to hide it. */
  readonly icon = input<string | null>(null);
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismissed = signal(false);
  readonly closed = output<void>();

  protected readonly colorClass = computed(() => llColorClass(this.color()));
  protected readonly iconName = computed(() => this.icon() ?? DEFAULT_ICONS[this.color()]);

  dismiss(): void {
    this.dismissed.set(true);
    this.closed.emit();
  }

  /** Shows the alert again after it was dismissed. */
  show(): void {
    this.dismissed.set(false);
  }
}

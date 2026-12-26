import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { LlColor, llColorClass } from '@litline/design/core';

/**
 * - `outlined`: a fine line around it, the default.
 * - `filled`: ink with a lit line below, for the main action of a view.
 * - `tonal`: a tint of its color, for actions that need to stand out less than the main one.
 * - `text`: nothing around it, for low-emphasis and inline actions.
 */
export type LlButtonAppearance = 'outlined' | 'filled' | 'tonal' | 'text';
export type LlButtonSize = 'sm' | 'md' | 'lg';

const defaultColor = (appearance: LlButtonAppearance): LlColor =>
  appearance === 'filled' || appearance === 'tonal' ? 'app' : 'neutral';

@Directive({
  host: {
    '[class]': 'hostClasses()',
    '[attr.disabled]': 'isAnchor || !disabled() ? null : ""',
    '[attr.aria-disabled]': 'isAnchor && disabled() ? "true" : null',
    '[attr.tabindex]': 'isAnchor && disabled() ? -1 : null',
    '[attr.aria-busy]': 'loading() || null',
    '(click)': 'haltDisabledEvents($event)',
  },
})
export abstract class LlButtonBase {
  protected readonly isAnchor =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'A';

  abstract readonly appearanceInput: () => LlButtonAppearance | '';
  /** By default, the color of the app in `filled` and `tonal`, and none in the rest. */
  readonly color = input<LlColor | null>(null);
  readonly size = input<LlButtonSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The line runs while something is being done, and clicks are ignored. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected abstract readonly baseClass: string;

  readonly appearance = computed(() => this.appearanceInput() || 'outlined');

  protected readonly hostClasses = computed(() =>
    [
      'll-button',
      this.baseClass,
      `ll-button--${this.appearance()}`,
      `ll-button--${this.size()}`,
      this.loading() ? 'll-button--loading' : '',
      llColorClass(this.color() ?? defaultColor(this.appearance())),
    ].join(' '),
  );

  protected haltDisabledEvents(event: Event): void {
    if (this.loading() || (this.isAnchor && this.disabled())) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
}

/**
 * Button. The attribute value picks the appearance.
 *
 *   <button ll-button>New folder</button>
 *   <button ll-button="filled">Upload</button>
 *   <a ll-button="text" href="/recovery">Reset password</a>
 */
@Component({
  selector: 'button[ll-button], a[ll-button]',
  exportAs: 'llButton',
  template: '<ng-content />',
  styleUrl: 'button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.ll-button--block]': 'block()',
  },
})
export class LlButton extends LlButtonBase {
  readonly appearanceInput = input<LlButtonAppearance | ''>('', { alias: 'll-button' });
  /** Stretches to the width of its container. */
  readonly block = input(false, { transform: booleanAttribute });
  protected readonly baseClass = 'll-button--label';
}

/**
 * Square button that only holds an icon. Always give it an `aria-label`.
 *
 *   <button ll-icon-button aria-label="Copy link"><ll-icon>content_copy</ll-icon></button>
 */
@Component({
  selector: 'button[ll-icon-button], a[ll-icon-button]',
  exportAs: 'llIconButton',
  template: '<ng-content />',
  styleUrl: 'button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LlIconButton extends LlButtonBase {
  readonly appearanceInput = input<LlButtonAppearance | ''>('', { alias: 'll-icon-button' });
  protected readonly baseClass = 'll-button--icon';
}

/** Class list of a button, for components that render as a button without `LlButton`. */
export function llButtonClasses(options: {
  appearance?: LlButtonAppearance;
  size?: LlButtonSize;
  color?: LlColor | null;
  icon?: boolean;
}): string {
  const appearance = options.appearance ?? 'outlined';
  return [
    'll-button',
    options.icon ? 'll-button--icon' : 'll-button--label',
    `ll-button--${appearance}`,
    `ll-button--${options.size ?? 'md'}`,
    llColorClass(options.color ?? defaultColor(appearance)),
  ].join(' ');
}

/**
 * Loads the button styles. Inject `_CdkPrivateStyleLoader` and call `load(_LlButtonStyles)` from
 * components that use `llButtonClasses()`.
 * @docs-private
 */
@Component({
  template: '',
  styleUrl: 'button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without it Angular takes every style loader for the same component, and only loads the first
  host: { 'll-button-styles': '' },
})
export class _LlButtonStyles {}

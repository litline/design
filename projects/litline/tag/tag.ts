import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { LlHue, llHueClass, LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';

export type LlTagSize = 'sm' | 'md';

/**
 * Tag with its own light. As a `<button>` it filters: `selected` turns the light up.
 *
 *   <ll-tag hue="blue">photo</ll-tag>
 *   <ll-tag hue="red" removable (removed)="drop('japan')">japan</ll-tag>
 *   <button ll-tag hue="yellow" [selected]="year()" (click)="toggle()">2026</button>
 *
 * Unlike `ll-chip`, its color is content chosen by people and means nothing to the interface.
 */
@Component({
  selector: 'll-tag, button[ll-tag], a[ll-tag]',
  exportAs: 'llTag',
  imports: [LlIcon],
  template: `
    <span class="ll-tag__label" [id]="labelId"><ng-content /></span>
    @if (removable() && !isNativeControl) {
      <button
        type="button"
        class="ll-tag__remove"
        [id]="labelId + '-remove'"
        [attr.aria-label]="intl.removeTag"
        [attr.aria-labelledby]="labelId + '-remove ' + labelId"
        (click)="$event.stopPropagation(); removed.emit()"
      >
        <ll-icon>close</ll-icon>
      </button>
    }
  `,
  styleUrl: 'tag.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClasses()',
    '[attr.aria-pressed]': 'isButton ? selected() : null',
  },
})
export class LlTag {
  protected readonly intl = inject(LlIntl);
  protected readonly labelId = inject(_IdGenerator).getId('ll-tag-');
  private readonly tagName = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName;
  protected readonly isButton = this.tagName === 'BUTTON';
  /** A button cannot hold another one, so these are never removable. */
  protected readonly isNativeControl = this.isButton || this.tagName === 'A';

  readonly hue = input<LlHue>('gray');
  readonly size = input<LlTagSize>('md');
  /** Leave it unset on buttons that do not toggle. */
  readonly selected = input<boolean | undefined>(undefined);
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removed = output<void>();

  protected readonly hostClasses = computed(
    () =>
      `ll-tag ll-tag--${this.size()} ${llHueClass(this.hue())}${this.selected() ? ' ll-tag--selected' : ''}`,
  );
}

/** Row of tags that wraps. */
@Directive({ selector: 'll-tag-set, [llTagSet]', host: { class: 'll-tag-set' } })
export class LlTagSet {}

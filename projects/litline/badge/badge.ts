import { _IdGenerator, AriaDescriber } from '@angular/cdk/a11y';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  Renderer2,
  ViewEncapsulation,
} from '@angular/core';
import { LlColor, llColorClass } from '@litline/design/core';

/** The spark of the logo, to mark a state. `off` renders it unlit. */
@Component({
  selector: 'll-spark',
  template: '',
  styleUrl: 'badge.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class]': '"ll-spark " + (color() === "off" ? "ll-spark--off" : colorClass())',
  },
})
export class LlSpark {
  readonly color = input<LlColor | 'off'>('app');
  protected readonly colorClass = computed(() => llColorClass(this.color() as LlColor));
}

/**
 * Status with a spark.
 *
 *   <ll-badge color="warning">Expires soon</ll-badge>
 */
@Component({
  selector: 'll-badge',
  exportAs: 'llBadge',
  imports: [LlSpark],
  template: `
    @if (spark()) {
      <ll-spark [color]="color()" />
    }
    <span class="ll-badge__label"><ng-content /></span>
  `,
  styleUrl: 'badge.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"ll-badge " + colorClass()',
  },
})
export class LlBadge {
  readonly color = input<LlColor>('app');
  /** Shows the spark. */
  readonly spark = input(true, { transform: booleanAttribute });
  protected readonly colorClass = computed(() => llColorClass(this.color()));
}

/** Loads the badge styles for the `llBadge` directive, which has no template of its own. */
@Component({
  template: '',
  styleUrl: 'badge.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without it Angular takes every style loader for the same component, and only loads the first
  host: { 'll-badge-styles': '' },
})
export class LlBadgeStyles {}

export type LlBadgePosition = 'above after' | 'above before' | 'below after' | 'below before';

/**
 * Count or spark attached to the corner of an element.
 *
 *   <button ll-icon-button aria-label="3 alerts" [llBadge]="3"><ll-icon>notifications</ll-icon></button>
 *   <ll-icon llBadge llBadgeColor="app">devices</ll-icon>   (empty content → spark)
 */
@Directive({
  selector: '[llBadge]',
  exportAs: 'llBadgeDirective',
  host: { class: 'll-badge-host' },
})
export class LlBadgeDirective implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly describer = inject(AriaDescriber);
  private readonly element: HTMLElement = this.renderer.createElement('span');
  private describedBy = '';

  readonly content = input<string | number | null | undefined>(undefined, { alias: 'llBadge' });
  readonly color = input<LlColor>('error', { alias: 'llBadgeColor' });
  readonly position = input<LlBadgePosition>('above after', { alias: 'llBadgePosition' });
  readonly hidden = input(false, { alias: 'llBadgeHidden', transform: booleanAttribute });
  /** Text announced to assistive technology, e.g. "3 unread alerts". */
  readonly description = input('', { alias: 'llBadgeDescription' });

  constructor() {
    inject(_CdkPrivateStyleLoader).load(LlBadgeStyles);
    this.element.id = inject(_IdGenerator).getId('ll-badge-content-');
    this.element.setAttribute('aria-hidden', 'true');
    this.renderer.appendChild(this.host.nativeElement, this.element);

    effect(() => {
      const content = this.content();
      const text = content == null ? '' : String(content).trim();
      const [vertical, horizontal] = this.position().split(' ');
      this.element.textContent = text;
      this.element.className = [
        'll-badge-indicator',
        llColorClass(this.color()),
        `ll-badge-indicator--${vertical}`,
        `ll-badge-indicator--${horizontal}`,
        text ? '' : 'll-badge-indicator--dot',
        this.hidden() ? 'll-badge-indicator--hidden' : '',
      ].join(' ');
    });

    effect(() => {
      const description = this.description();
      if (this.describedBy)
        this.describer.removeDescription(this.host.nativeElement, this.describedBy);
      this.describedBy = description;
      if (description) this.describer.describe(this.host.nativeElement, description);
    });
  }

  ngOnDestroy(): void {
    if (this.describedBy)
      this.describer.removeDescription(this.host.nativeElement, this.describedBy);
    this.element.remove();
  }
}

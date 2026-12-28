import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

/**
 * Screens of an app at the bottom of a phone, where the thumb is. From three to six.
 *
 *   <nav ll-bottom-nav aria-label="Screens">
 *     <a ll-bottom-nav-item routerLink="/" active><ll-icon>home</ll-icon> Home</a>
 *     <a ll-bottom-nav-item routerLink="/search"><ll-icon>search</ll-icon> Search</a>
 *   </nav>
 *
 * It does not place itself: put it at the end of the page, or fix it. It already leaves room for the
 * gestures bar of the phone.
 */
@Component({
  selector: 'nav[ll-bottom-nav]',
  exportAs: 'llBottomNav',
  template: '<ng-content />',
  styleUrl: 'bottom-nav.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-bottom-nav' },
})
export class LlBottomNav {}

@Component({
  selector: 'a[ll-bottom-nav-item], button[ll-bottom-nav-item]',
  exportAs: 'llBottomNavItem',
  template: `
    <ng-content select="ll-icon, ll-glyph" />
    <span class="ll-bottom-nav__label"><ng-content /></span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-bottom-nav__item',
    '[class.ll-bottom-nav__item--active]': 'active()',
    '[attr.aria-current]': 'active() ? "page" : null',
  },
})
export class LlBottomNavItem {
  /** It is the screen that is open. */
  readonly active = input(false, { transform: booleanAttribute });
}

export const LL_BOTTOM_NAV = [LlBottomNav, LlBottomNavItem] as const;

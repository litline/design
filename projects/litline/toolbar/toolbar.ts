import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
  ViewEncapsulation,
} from '@angular/core';

/**
 * Top bar of an app.
 *
 *   <ll-toolbar>
 *     <span llToolbarBrand>Vitral</span>
 *     <span class="ll-caption">Beta</span>
 *     <span llToolbarSpacer></span>
 *     <button ll-button size="sm">Sign out</button>
 *   </ll-toolbar>
 */
@Component({
  selector: 'll-toolbar',
  exportAs: 'llToolbar',
  template: `
    <div class="ll-toolbar__inner"><ng-content /></div>
    <ng-content select="ll-toolbar-row" />
  `,
  styleUrl: 'toolbar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-toolbar',
    '[class.ll-toolbar--footer]': 'position() === "bottom"',
    '[style.--ll-toolbar-max-width]': 'maxWidth()',
  },
})
export class LlToolbar {
  /** `bottom` draws the seam on top, for console footers. */
  readonly position = input<'top' | 'bottom'>('top');
  /** Max width of the centered content, e.g. `1040px`. `none` spans the full width. */
  readonly maxWidth = input('none');
}

/** Additional row inside a toolbar. */
@Directive({ selector: 'll-toolbar-row', host: { class: 'll-toolbar__inner ll-toolbar-row' } })
export class LlToolbarRow {}

/** Pushes the following items to the end. */
@Directive({ selector: '[llToolbarSpacer]', host: { class: 'll-toolbar-spacer' } })
export class LlToolbarSpacer {}

/** Product name set in the display face. */
@Directive({ selector: '[llToolbarBrand]', host: { class: 'll-toolbar-brand' } })
export class LlToolbarBrand {}

export const LL_TOOLBAR = [LlToolbar, LlToolbarRow, LlToolbarSpacer, LlToolbarBrand] as const;

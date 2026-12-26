import { CdkListbox, CdkOption } from '@angular/cdk/listbox';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';

const ITEM_TEMPLATE = `
  <ng-content select="[llListItemIcon], [llListItemAvatar]" />
  <span class="ll-list-item__content">
    <ng-content select="[llListItemOverline]" />
    <ng-content select="[llListItemTitle]" />
    <ng-content select="[llListItemLine]" />
    <ng-content />
  </span>
  <ng-content select="[llListItemMeta]" />
`;

/**
 * Plain list of rows.
 *
 *   <ll-list>
 *     <ll-list-item>
 *       <ll-icon llListItemIcon>key</ll-icon>
 *       <span llListItemTitle>YubiKey 5C NFC</span>
 *       <span llListItemLine>Added 2026-11-02</span>
 *       <ll-badge llListItemMeta color="info">Passkey</ll-badge>
 *     </ll-list-item>
 *   </ll-list>
 */
@Component({
  selector: 'll-list',
  exportAs: 'llList',
  template: '<ng-content />',
  styleUrl: 'list.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-list', role: 'list', '[class.ll-list--dense]': 'dense()' },
})
export class LlList {
  readonly dense = input(false, { transform: booleanAttribute });
}

/** Navigation list: items are links or buttons. Wrap it in `<nav>` or give it an aria-label. */
@Component({
  selector: 'll-nav-list',
  exportAs: 'llNavList',
  template: '<ng-content />',
  styleUrl: 'list.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-list ll-nav-list', '[class.ll-list--dense]': 'dense()' },
})
export class LlNavList {
  readonly dense = input(false, { transform: booleanAttribute });
}

@Component({
  selector: 'll-list-item, a[ll-list-item], button[ll-list-item]',
  exportAs: 'llListItem',
  template: ITEM_TEMPLATE,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-list-item',
    '[attr.role]': 'interactive ? null : "listitem"',
    '[class.ll-list-item--interactive]': 'interactive',
    '[class.ll-list-item--activated]': 'activated()',
    '[class.ll-list-item--disabled]': 'disabled()',
    '[attr.aria-current]': 'activated() ? "page" : null',
    '[attr.aria-disabled]': 'disabled() || null',
  },
})
export class LlListItem {
  /** Links and buttons are interactive rows; plain items are list items. */
  protected readonly interactive = ['A', 'BUTTON'].includes(
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName,
  );
  /** Marks the current page in a nav list. */
  readonly activated = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
}

@Directive({ selector: '[llListItemIcon]', host: { class: 'll-list-item__icon' } })
export class LlListItemIcon {}

@Directive({ selector: '[llListItemAvatar]', host: { class: 'll-list-item__avatar' } })
export class LlListItemAvatar {}

@Directive({ selector: '[llListItemTitle]', host: { class: 'll-list-item__title' } })
export class LlListItemTitle {}

@Directive({ selector: '[llListItemLine]', host: { class: 'll-list-item__line' } })
export class LlListItemLine {}

@Directive({ selector: '[llListItemOverline]', host: { class: 'll-list-item__overline' } })
export class LlListItemOverline {}

@Directive({ selector: '[llListItemMeta]', host: { class: 'll-list-item__meta' } })
export class LlListItemMeta {}

/** Heading between list groups. */
@Directive({
  selector: '[llSubheader]',
  host: { class: 'll-list-subheader', role: 'presentation' },
})
export class LlListSubheader {}

/**
 * Keyboard-navigable list of selectable options, built on `@angular/cdk/listbox`.
 * Works with forms (`formControlName`, `ngModel`) or `[(value)]`; the value is always an array.
 *
 *   <ll-selection-list multiple formControlName="scopes" aria-label="Scopes">
 *     <ll-list-option value="read">Read identities</ll-list-option>
 *   </ll-selection-list>
 */
@Component({
  selector: 'll-selection-list',
  exportAs: 'llSelectionList',
  template: '<ng-content />',
  styleUrl: 'list.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkListbox,
      inputs: [
        'cdkListboxValue: value',
        'cdkListboxMultiple: multiple',
        'cdkListboxDisabled: disabled',
        'cdkListboxCompareWith: compareWith',
        'cdkListboxOrientation: orientation',
      ],
      outputs: ['cdkListboxValueChange: valueChange'],
    },
  ],
  host: {
    class: 'll-list ll-selection-list',
    '[class.ll-selection-list--multiple]': 'listbox.multiple',
    '[class.ll-list--dense]': 'dense()',
  },
})
export class LlSelectionList<T = unknown> {
  readonly listbox = inject<CdkListbox<T>>(CdkListbox);
  readonly dense = input(false, { transform: booleanAttribute });
}

/** Option of an `ll-selection-list`: shows a check box (multiple) or a spark (single). */
@Component({
  selector: 'll-list-option',
  exportAs: 'llListOption',
  template: `
    <span class="ll-list-option__control" aria-hidden="true"></span>
    ${ITEM_TEMPLATE}
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkOption,
      inputs: [
        'cdkOption: value',
        'cdkOptionDisabled: disabled',
        'cdkOptionTypeaheadLabel: typeaheadLabel',
      ],
    },
  ],
  host: { class: 'll-list-item ll-list-item--interactive ll-list-option' },
})
export class LlListOption<T = unknown> {
  readonly option = inject<CdkOption<T>>(CdkOption);
}

export const LL_LIST = [
  LlList,
  LlNavList,
  LlListItem,
  LlListItemIcon,
  LlListItemAvatar,
  LlListItemTitle,
  LlListItemLine,
  LlListItemOverline,
  LlListItemMeta,
  LlListSubheader,
  LlSelectionList,
  LlListOption,
] as const;

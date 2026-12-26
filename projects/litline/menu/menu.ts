import {
  CdkContextMenuTrigger,
  CdkMenu,
  CdkMenuGroup,
  CdkMenuItem,
  CdkMenuItemCheckbox,
  CdkMenuItemRadio,
  CdkMenuTrigger,
} from '@angular/cdk/menu';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { LlColor, llColorClass } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';

/**
 * Menu panel, built on `@angular/cdk/menu`. Declare it inside an `ng-template` and open it with
 * `llMenuTriggerFor` (or `llContextMenuTriggerFor`).
 *
 *   <button ll-button [llMenuTriggerFor]="actions">Actions</button>
 *   <ng-template #actions>
 *     <ll-menu>
 *       <button ll-menu-item><ll-icon>edit</ll-icon> Rename</button>
 *       <button ll-menu-item [llMenuTriggerFor]="more">More</button>
 *       <ll-divider />
 *       <button ll-menu-item color="error"><ll-icon>logout</ll-icon> Revoke</button>
 *     </ll-menu>
 *   </ng-template>
 */
@Component({
  selector: 'll-menu',
  exportAs: 'llMenu',
  template: '<ng-content />',
  styleUrl: 'menu.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CdkMenu, outputs: ['closed'] }],
  host: { class: 'll-menu' },
})
export class LlMenu {}

/** Menu entry. Add `[llMenuTriggerFor]` to open a submenu. */
@Component({
  selector: 'button[ll-menu-item], a[ll-menu-item]',
  exportAs: 'llMenuItem',
  imports: [LlIcon],
  template: `
    <ng-content select="ll-icon" />
    <span class="ll-menu-item__label"><ng-content /></span>
    <ng-content select="[llMenuItemMeta]" />
    @if (trigger) {
      <ll-icon class="ll-menu-item__submenu" [size]="18">chevron_right</ll-icon>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkMenuItem,
      inputs: ['cdkMenuItemDisabled: disabled', 'cdkMenuitemTypeaheadLabel: typeaheadLabel'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
  ],
  host: { '[class]': 'classes()' },
})
export class LlMenuItem {
  protected readonly trigger = inject(CdkMenuTrigger, { self: true, optional: true });
  readonly color = input<LlColor | null>(null);
  protected readonly classes = computed(
    () =>
      `ll-menu-item ${this.color() ? 'll-menu-item--colored ' + llColorClass(this.color()) : ''}`,
  );
}

/** Menu entry with a check mark. */
@Component({
  selector: 'button[ll-menu-item-checkbox]',
  exportAs: 'llMenuItemCheckbox',
  template: `
    <span class="ll-menu-item__check" aria-hidden="true"></span>
    <span class="ll-menu-item__label"><ng-content /></span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkMenuItemCheckbox,
      inputs: ['cdkMenuItemChecked: checked', 'cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
  ],
  host: { class: 'll-menu-item ll-menu-item--checkbox' },
})
export class LlMenuItemCheckbox {}

/** Menu entry that is one choice of an `llMenuGroup`. */
@Component({
  selector: 'button[ll-menu-item-radio]',
  exportAs: 'llMenuItemRadio',
  template: `
    <span class="ll-menu-item__spark" aria-hidden="true"></span>
    <span class="ll-menu-item__label"><ng-content /></span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkMenuItemRadio,
      inputs: ['cdkMenuItemChecked: checked', 'cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
  ],
  host: { class: 'll-menu-item ll-menu-item--radio' },
})
export class LlMenuItemRadio {}

/** Groups radio items; only one of them can be checked. */
@Directive({
  selector: '[llMenuGroup]',
  hostDirectives: [CdkMenuGroup],
  host: { class: 'll-menu-group' },
})
export class LlMenuGroup {}

/** Heading inside a menu. */
@Directive({ selector: '[llMenuHeader]', host: { class: 'll-menu-header', role: 'presentation' } })
export class LlMenuHeader {}

/** Opens a menu on click or keyboard. */
@Directive({
  selector: '[llMenuTriggerFor]',
  exportAs: 'llMenuTrigger',
  hostDirectives: [
    {
      directive: CdkMenuTrigger,
      inputs: [
        'cdkMenuTriggerFor: llMenuTriggerFor',
        'cdkMenuPosition: llMenuPosition',
        'cdkMenuTriggerData: llMenuTriggerData',
      ],
      outputs: ['cdkMenuOpened: llMenuOpened', 'cdkMenuClosed: llMenuClosed'],
    },
  ],
})
export class LlMenuTrigger {
  readonly trigger = inject(CdkMenuTrigger);
}

/** Opens a menu on right click, at the pointer. */
@Directive({
  selector: '[llContextMenuTriggerFor]',
  exportAs: 'llContextMenuTrigger',
  hostDirectives: [
    {
      directive: CdkContextMenuTrigger,
      inputs: [
        'cdkContextMenuTriggerFor: llContextMenuTriggerFor',
        'cdkContextMenuTriggerData: llContextMenuTriggerData',
        'cdkContextMenuDisabled: llContextMenuDisabled',
      ],
      outputs: [
        'cdkContextMenuOpened: llContextMenuOpened',
        'cdkContextMenuClosed: llContextMenuClosed',
      ],
    },
  ],
})
export class LlContextMenuTrigger {}

export const LL_MENU = [
  LlMenu,
  LlMenuItem,
  LlMenuItemCheckbox,
  LlMenuItemRadio,
  LlMenuGroup,
  LlMenuHeader,
  LlMenuTrigger,
  LlContextMenuTrigger,
] as const;

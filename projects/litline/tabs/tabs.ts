import { _IdGenerator, FocusableOption, FocusKeyManager } from '@angular/cdk/a11y';
import { ENTER, hasModifierKey, SPACE } from '@angular/cdk/keycodes';
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  TemplateRef,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';

/** Custom label content: `<ng-template llTabLabel><ll-icon>key</ll-icon> Passkeys</ng-template>`. */
@Directive({ selector: 'ng-template[llTabLabel]' })
export class LlTabLabel {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Lazily rendered tab content: `<ng-template llTabContent>…</ng-template>`. */
@Directive({ selector: 'ng-template[llTabContent]' })
export class LlTabContent {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** One tab of a `ll-tab-group`. */
@Component({
  selector: 'll-tab',
  exportAs: 'llTab',
  template: '<ng-template><ng-content /></ng-template>',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LlTab {
  readonly label = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly labelTemplate = contentChild(LlTabLabel);
  readonly lazyContent = contentChild(LlTabContent);
  readonly implicitContent = viewChild.required(TemplateRef);
  readonly content = computed(() => this.lazyContent()?.template ?? this.implicitContent());
}

/** Focusable header button, used by the keyboard manager. */
@Directive({ selector: '[llTabHeader]' })
export class LlTabHeader implements FocusableOption {
  readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef);
  readonly tabDisabled = input(false, { alias: 'llTabHeader' });
  get disabled(): boolean {
    return this.tabDisabled();
  }
  focus(): void {
    this.element.nativeElement.focus();
  }
}

export class LlTabChangeEvent {
  constructor(
    readonly index: number,
    readonly tab: LlTab,
  ) {}
}

/**
 * Row of tabs. The selected one has a lit line.
 *
 *   <ll-tab-group [(selectedIndex)]="section">
 *     <span llTabGroupAside class="ll-caption">3 devices</span>
 *     <ll-tab label="Security">…</ll-tab>
 *     <ll-tab label="Profile">…</ll-tab>
 *   </ll-tab-group>
 */
@Component({
  selector: 'll-tab-group',
  exportAs: 'llTabGroup',
  imports: [NgTemplateOutlet, LlTabHeader],
  template: `
    <div class="ll-tab-group__bar">
      <div
        class="ll-tab-group__list"
        role="tablist"
        [attr.aria-label]="ariaLabel()"
        (keydown)="onKeydown($event)"
      >
        @for (tab of tabs(); track tab) {
          <button
            type="button"
            role="tab"
            class="ll-tab-group__tab"
            [llTabHeader]="tab.disabled()"
            [id]="tabId($index)"
            [class.ll-tab-group__tab--active]="$index === selectedIndex()"
            [attr.aria-selected]="$index === selectedIndex()"
            [attr.aria-controls]="panelId($index)"
            [attr.aria-label]="tab.ariaLabel()"
            [attr.aria-disabled]="tab.disabled() || null"
            [attr.tabindex]="$index === focusIndex() ? 0 : -1"
            (click)="select($index)"
            (focus)="focusIndexChange($index)"
          >
            @if (tab.labelTemplate(); as label) {
              <ng-container [ngTemplateOutlet]="label.template" />
            } @else {
              {{ tab.label() }}
            }
          </button>
        }
      </div>
      <ng-content select="[llTabGroupAside]" />
    </div>
    @for (tab of tabs(); track tab) {
      @if ($index === selectedIndex()) {
        <div
          class="ll-tab-group__panel"
          role="tabpanel"
          tabindex="0"
          [id]="panelId($index)"
          [attr.aria-labelledby]="tabId($index)"
        >
          <ng-container [ngTemplateOutlet]="tab.content()" />
        </div>
      }
    }
  `,
  styleUrl: 'tabs.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-tab-group',
    '[class.ll-tab-group--stretch]': 'stretch()',
  },
})
export class LlTabGroup {
  private readonly injector = inject(Injector);
  private readonly baseId = inject(_IdGenerator).getId('ll-tab-group-');

  readonly selectedIndex = model(0);
  /** Tabs share the full width of the bar. */
  readonly stretch = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly selectedTabChange = output<LlTabChangeEvent>();

  readonly tabs = contentChildren(LlTab);
  private readonly headers = viewChildren(LlTabHeader);
  protected readonly focusIndex = computed(() => this.selectedIndex());

  private readonly keyManager = new FocusKeyManager(this.headers, this.injector)
    .withHorizontalOrientation('ltr')
    .withHomeAndEnd()
    .withWrap();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.keyManager.destroy());
  }

  select(index: number): void {
    const tab = this.tabs()[index];
    if (!tab || tab.disabled() || index === this.selectedIndex()) return;
    this.selectedIndex.set(index);
    this.selectedTabChange.emit(new LlTabChangeEvent(index, tab));
  }

  protected tabId(index: number): string {
    return `${this.baseId}-tab-${index}`;
  }

  protected panelId(index: number): string {
    return `${this.baseId}-panel-${index}`;
  }

  protected focusIndexChange(index: number): void {
    this.keyManager.updateActiveItem(index);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if ((event.keyCode === ENTER || event.keyCode === SPACE) && !hasModifierKey(event)) {
      const index = this.keyManager.activeItemIndex;
      if (index != null && index >= 0) {
        event.preventDefault();
        this.select(index);
      }
      return;
    }
    this.keyManager.onKeydown(event);
  }
}

/**
 * Tab-styled navigation for routes.
 *
 *   <nav ll-tab-nav-bar aria-label="Account">
 *     <a ll-tab-link routerLink="security" routerLinkActive #rla="routerLinkActive" [active]="rla.isActive">Security</a>
 *   </nav>
 */
@Component({
  selector: 'nav[ll-tab-nav-bar]',
  exportAs: 'llTabNavBar',
  template:
    '<div class="ll-tab-group__list"><ng-content /></div><ng-content select="[llTabGroupAside]" />',
  styleUrl: 'tabs.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-tab-group__bar ll-tab-nav-bar' },
})
export class LlTabNavBar {}

@Directive({
  selector: 'a[ll-tab-link]',
  exportAs: 'llTabLink',
  host: {
    class: 'll-tab-group__tab',
    '[class.ll-tab-group__tab--active]': 'active()',
    '[attr.aria-current]': 'active() ? "page" : null',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.tabindex]': 'disabled() ? -1 : null',
  },
})
export class LlTabLink {
  readonly active = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
}

export const LL_TABS = [
  LlTabGroup,
  LlTab,
  LlTabLabel,
  LlTabContent,
  LlTabNavBar,
  LlTabLink,
] as const;

import { _IdGenerator } from '@angular/cdk/a11y';
import { CdkAccordion, CdkAccordionItem } from '@angular/cdk/accordion';
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  Directive,
  inject,
  input,
  signal,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { LlIcon } from '@litline/design/icon';

/** Groups expansion panels. With `multi`, several can be open at once. */
@Directive({
  selector: 'll-accordion',
  exportAs: 'llAccordion',
  hostDirectives: [{ directive: CdkAccordion, inputs: ['multi'] }],
  host: { class: 'll-accordion' },
})
export class LlAccordion {
  readonly accordion = inject(CdkAccordion);

  openAll(): void {
    this.accordion.openAll();
  }

  closeAll(): void {
    this.accordion.closeAll();
  }
}

/** Content rendered only when the panel first opens: `<ng-template llExpansionPanelContent>`. */
@Directive({ selector: 'ng-template[llExpansionPanelContent]' })
export class LlExpansionPanelContent {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** Panel title inside the header. */
@Directive({ selector: 'll-panel-title', host: { class: 'll-expansion-panel__title' } })
export class LlPanelTitle {}

/** Secondary text inside the header, after the title. */
@Directive({ selector: 'll-panel-description', host: { class: 'll-expansion-panel__description' } })
export class LlPanelDescription {}

/** Buttons at the bottom of an open panel. */
@Directive({ selector: 'll-action-row', host: { class: 'll-expansion-panel__actions' } })
export class LlActionRow {}

/**
 * Collapsible panel.
 *
 *   <ll-expansion-panel>
 *     <ll-expansion-panel-header>
 *       <ll-panel-title>Recovery codes</ll-panel-title>
 *       <ll-panel-description>8 of 10 left</ll-panel-description>
 *     </ll-expansion-panel-header>
 *     …
 *   </ll-expansion-panel>
 */
@Component({
  selector: 'll-expansion-panel',
  exportAs: 'llExpansionPanel',
  imports: [NgTemplateOutlet],
  template: `
    <ng-content select="ll-expansion-panel-header" />
    <div
      class="ll-expansion-panel__body"
      role="region"
      [id]="bodyId"
      [attr.aria-labelledby]="headerId"
      [attr.inert]="item.expanded ? null : ''"
    >
      <div class="ll-expansion-panel__clip">
        <div class="ll-expansion-panel__content">
          <ng-content />
          @if (lazyContent(); as lazy) {
            @if (rendered()) {
              <ng-container [ngTemplateOutlet]="lazy.template" />
            }
          }
        </div>
        <ng-content select="ll-action-row" />
      </div>
    </div>
  `,
  styleUrl: 'expansion.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkAccordionItem,
      inputs: ['expanded', 'disabled'],
      outputs: ['opened', 'closed', 'expandedChange'],
    },
  ],
  host: {
    class: 'll-expansion-panel',
    '[class.ll-expansion-panel--expanded]': 'item.expanded',
    '[class.ll-expansion-panel--disabled]': 'item.disabled',
    '[class.ll-expansion-panel--flat]': 'flat()',
  },
})
export class LlExpansionPanel {
  readonly item = inject(CdkAccordionItem);
  private readonly ids = inject(_IdGenerator);
  readonly headerId = this.ids.getId('ll-expansion-header-');
  readonly bodyId = this.ids.getId('ll-expansion-body-');
  /** No raised shadow when open, for panels inside cards. */
  readonly flat = input(false, { transform: booleanAttribute });
  /** Hides the chevron. */
  readonly hideToggle = input(false, { transform: booleanAttribute });

  protected readonly lazyContent = contentChild(LlExpansionPanelContent);
  protected readonly rendered = signal(false);

  constructor() {
    const markRendered = () => this.rendered.set(true);
    this.item.opened.subscribe(markRendered);
    queueMicrotask(() => this.item.expanded && markRendered());
  }

  open(): void {
    this.item.open();
  }

  close(): void {
    this.item.close();
  }

  toggle(): void {
    this.item.toggle();
  }
}

/** Clickable header row of an `ll-expansion-panel`. */
@Component({
  selector: 'll-expansion-panel-header',
  imports: [LlIcon],
  template: `
    <span class="ll-expansion-panel__header-content">
      <ng-content select="ll-panel-title" />
      <ng-content select="ll-panel-description" />
      <ng-content />
    </span>
    @if (!panel.hideToggle()) {
      <ll-icon class="ll-expansion-panel__chevron" [size]="20">expand_more</ll-icon>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-expansion-panel__header',
    role: 'button',
    '[id]': 'panel.headerId',
    '[attr.tabindex]': 'panel.item.disabled ? -1 : 0',
    '[attr.aria-expanded]': 'panel.item.expanded',
    '[attr.aria-controls]': 'panel.bodyId',
    '[attr.aria-disabled]': 'panel.item.disabled',
    '(click)': 'toggle()',
    '(keydown.enter)': 'toggle($event)',
    '(keydown.space)': 'toggle($event)',
  },
})
export class LlExpansionPanelHeader {
  protected readonly panel = inject(LlExpansionPanel);

  protected toggle(event?: Event): void {
    event?.preventDefault();
    if (!this.panel.item.disabled) this.panel.toggle();
  }
}

export const LL_EXPANSION = [
  LlAccordion,
  LlExpansionPanel,
  LlExpansionPanelHeader,
  LlExpansionPanelContent,
  LlPanelTitle,
  LlPanelDescription,
  LlActionRow,
] as const;

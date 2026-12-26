import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { LlColor, llColorClass } from '@litline/design/core';

/**
 * The viewer: dark glass by day and by night, where an app shows its data. Everything inside uses
 * the colors of the night, also other components.
 *
 *   <ll-viewer>
 *     <ll-viewer-row label="holiday.mov" color="app">66 %</ll-viewer-row>
 *     <ll-parts [total]="320" [done]="arrived()" />
 *     <p llViewerNote>4 minutes left</p>
 *   </ll-viewer>
 */
@Component({
  selector: 'll-viewer',
  exportAs: 'llViewer',
  template: '<ng-content />',
  styleUrl: 'viewer.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-viewer' },
})
export class LlViewer {}

/** A name and its value. The color lights up the value. */
@Component({
  selector: 'll-viewer-row',
  template: `
    <span class="ll-viewer-row__label">{{ label() }}</span>
    <span [class]="'ll-viewer-row__value ' + colorClass(color())"><ng-content /></span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-viewer-row' },
})
export class LlViewerRow {
  readonly label = input.required<string>();
  readonly color = input<LlColor | null>(null);
  protected readonly colorClass = llColorClass;
}

/** Quiet text of a viewer. */
@Directive({ selector: '[llViewerNote]', host: { class: 'll-viewer-note' } })
export class LlViewerNote {}

export const LL_VIEWER = [LlViewer, LlViewerRow, LlViewerNote] as const;

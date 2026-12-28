import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { lengthAt, PIVOT, spiral, tipAt, TURNS } from './spiral';

const SPIRAL = spiral();
/** Seconds from which it is not the time that goes by: somebody moved the song, or it is another one. */
const JUMP = 2;

/**
 * What is playing, as a record: a single groove from the edge to the label. The needle runs along it
 * and lights up what has played, and that is also what turns the record. The content is its label.
 *
 *   <ll-groove [value]="time()" [max]="duration()" [buffer]="buffered()" [playing]="playing()">
 *     <ll-cover [src]="song().cover" [name]="song().album" shape="round" />
 *   </ll-groove>
 *
 * It is only a picture, hidden from assistive tech. `ll-seek` is the one that says the time and moves it.
 */
@Component({
  selector: 'll-groove',
  exportAs: 'llGroove',
  template: `
    <div class="ll-groove__record" [style.rotate.deg]="turned()">
      <svg viewBox="0 0 100 100" focusable="false">
        <circle class="ll-groove__edge" cx="50" cy="50" r="49.5" />
        <path class="ll-groove__line" [attr.d]="line" />
        <path
          class="ll-groove__line ll-groove__line--buffer"
          pathLength="1"
          [attr.d]="line"
          [style.stroke-dasharray]="dash(buffered())"
        />
        <path
          class="ll-groove__line ll-groove__line--played"
          pathLength="1"
          [attr.d]="line"
          [style.stroke-dasharray]="dash(played())"
        />
      </svg>
      <div class="ll-groove__label"><ng-content /></div>
    </div>
    <svg class="ll-groove__arm" viewBox="0 0 100 100" focusable="false">
      <line [attr.x1]="pivot[0]" [attr.y1]="pivot[1]" [attr.x2]="tip()[0]" [attr.y2]="tip()[1]" />
    </svg>
  `,
  styleUrl: 'groove.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-groove',
    'aria-hidden': 'true',
    '[class.ll-groove--playing]': 'playing()',
    '[class.ll-groove--jumped]': 'step().jumped',
  },
})
export class LlGroove {
  /** Seconds played. */
  readonly value = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  /** Seconds it lasts. */
  readonly max = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  /** Seconds that are already here and can play with no network. */
  readonly buffer = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  /** The needle is lit while it plays. */
  readonly playing = input(false, { transform: booleanAttribute });

  protected readonly step = linkedSignal<number, { value: number; jumped: boolean }>({
    source: this.value,
    computation: (value, before) => ({
      value,
      jumped: !!before && Math.abs(value - before.value.value) > JUMP,
    }),
  });
  protected readonly line = SPIRAL;
  protected readonly pivot = PIVOT;
  protected readonly played = computed(() => this.part(this.value()));
  protected readonly buffered = computed(() => Math.max(this.played(), this.part(this.buffer())));
  protected readonly turned = computed(() => this.played() * TURNS * 360);
  protected readonly tip = computed(() => tipAt(this.played()));

  protected dash(part: number): string {
    return `${lengthAt(part)} 2`;
  }

  private part(seconds: number): number {
    const max = this.max();
    return max > 0 && Number.isFinite(max) ? Math.max(0, Math.min(1, seconds / max)) || 0 : 0;
  }
}

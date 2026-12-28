import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  numberAttribute,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { LlIntl, llTime } from '@litline/design/core';
import { LlGlyph } from '@litline/design/glyph';
import { LlPlaying, LlPlaySymbol } from '@litline/design/player';

export type LlTrackState = 'playing' | 'paused';

/**
 * Songs of a record, a list or a queue.
 *
 *   <ol ll-track-list>
 *     @for (song of songs(); track song.id) {
 *       <li ll-track [number]="$index + 1" [name]="song.name" [duration]="song.duration"
 *           [state]="stateOf(song)" [onDevice]="song.kept" (toggled)="toggle(song)">
 *         <span llTrackLine>{{ song.artists }}</span>
 *         <button llTrackAction ll-icon-button="text" size="sm" aria-label="More">…</button>
 *       </li>
 *     }
 *   </ol>
 */
@Directive({ selector: 'ol[ll-track-list], ul[ll-track-list]', host: { class: 'll-track-list' } })
export class LlTrackList {}

/**
 * One song. A press anywhere on the row plays or pauses it. What goes in `llTrackLine` as a link and
 * in `llTrackAction` keeps its own press.
 */
@Component({
  selector: 'li[ll-track]',
  exportAs: 'llTrack',
  imports: [LlGlyph, LlPlaying, LlPlaySymbol],
  template: `
    <ng-content select="[llTrackStart]" />
    <button
      type="button"
      class="ll-track__play"
      [disabled]="disabled()"
      [attr.aria-label]="state() === 'playing' ? intl.pauseTrack(name()) : intl.playTrack(name())"
      (click)="toggled.emit()"
    >
      <span class="ll-track__rest">
        @if (state(); as state) {
          <ll-playing aria-hidden="true" [paused]="state === 'paused'" />
        } @else {
          {{ number() ?? '' }}
        }
      </span>
      <ll-play-symbol class="ll-track__symbol" [playing]="state() === 'playing'" />
    </button>
    <ng-content select="ll-cover" />
    <span class="ll-track__names">
      <span class="ll-track__name">{{ name() }}</span>
      <ng-content select="[llTrackLine]" />
    </span>
    <span class="ll-track__end">
      @if (onDevice()) {
        <ll-glyph class="ll-track__kept" name="offline" size="17" [aria-label]="intl.onDevice" />
      }
      @if (duration() !== null) {
        <span class="ll-track__time">{{ time() }}</span>
      }
      <ng-content select="[llTrackAction]" />
    </span>
  `,
  styleUrl: 'tracks.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-track',
    '[class.ll-track--current]': '!!state()',
    '[class.ll-track--disabled]': 'disabled()',
    '[attr.aria-current]': 'state() ? "true" : null',
  },
})
export class LlTrack {
  protected readonly intl = inject(LlIntl);

  readonly name = input.required<string>();
  /** Its place in the record. A queue or a list with covers does not need it. */
  readonly number = input<number | string | null>(null);
  /** Seconds it lasts. */
  readonly duration = input<number | null, unknown>(null, {
    transform: (v: unknown) => (v == null || v === '' ? null : numberAttribute(v)),
  });
  /** Only for the one in the player. */
  readonly state = input<LlTrackState | null>(null);
  /** It is kept here and plays with no network. */
  readonly onDevice = input(false, { transform: booleanAttribute });
  /** It cannot play now: there is no network, or it is not published any more. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Play it, or pause it if it is playing. */
  readonly toggled = output<void>();

  protected readonly time = computed(() => llTime(this.duration()));
}

/** Second line of a song: who plays it. */
@Directive({ selector: '[llTrackLine]', host: { class: 'll-track__line' } })
export class LlTrackLine {}

/** Button at the end of a song. With a mouse it shows when the row is looked at. */
@Directive({ selector: '[llTrackAction]', host: { class: 'll-track__action' } })
export class LlTrackAction {}

/** Something before everything else: a handle to move the row, or a checkbox. */
@Directive({ selector: '[llTrackStart]', host: { class: 'll-track__start' } })
export class LlTrackStart {}

export const LL_TRACKS = [LlTrackList, LlTrack, LlTrackLine, LlTrackAction, LlTrackStart] as const;

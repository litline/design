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
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { LlButtonAppearance, LlButtonBase } from '@litline/design/button';
import { LlIntl, llTime } from '@litline/design/core';

/** What the arrows of the keyboard move, in seconds. */
const STEP = 5;

const TRIANGLE = {
  left: 'M7.5 5.2L12.6 8.4L12.6 15.6L7.5 18.8Z',
  right: 'M12.6 8.4L18.4 12L18.4 12L12.6 15.6Z',
};
const BARS = {
  left: 'M7 5.5L10 5.5L10 18.5L7 18.5Z',
  right: 'M14 5.5L17 5.5L17 18.5L14 18.5Z',
};

/**
 * The symbol of play, that turns into the one of pause. For something that already is a button.
 *
 *   <ll-play-symbol [playing]="playing()" />
 */
@Component({
  selector: 'll-play-symbol',
  exportAs: 'llPlaySymbol',
  template: `
    <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
      <path [attr.d]="shape().left" />
      <path [attr.d]="shape().right" />
    </svg>
  `,
  styleUrl: 'player.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-play-symbol', 'aria-hidden': 'true' },
})
export class LlPlaySymbol {
  readonly playing = input(false, { transform: booleanAttribute });
  protected readonly shape = computed(() => (this.playing() ? BARS : TRIANGLE));
}

/**
 * Play and pause. Its symbol turns into the other one, and its name says what a press does.
 *
 *   <button ll-play-button [playing]="playing()" [waiting]="buffering()" (click)="toggle()"></button>
 */
@Component({
  selector: 'button[ll-play-button]',
  exportAs: 'llPlayButton',
  imports: [LlPlaySymbol],
  template: '<ll-play-symbol [playing]="playing()" />',
  styleUrls: ['../button/button.scss', './player.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    // The line runs, but unlike with `loading` it can still be paused.
    '[class.ll-button--loading]': 'waiting() || loading()',
    '[attr.aria-label]': 'ariaLabel() ?? (playing() ? intl.pause : intl.play)',
  },
})
export class LlPlayButton extends LlButtonBase {
  protected readonly intl = inject(LlIntl);
  readonly appearanceInput = input<LlButtonAppearance, LlButtonAppearance | ''>('filled', {
    alias: 'll-play-button',
    transform: (value) => value || 'filled',
  });
  readonly playing = input(false, { transform: booleanAttribute });
  /** It should be playing, but the sound has not arrived yet. */
  readonly waiting = input(false, { transform: booleanAttribute });
  /** By default `Play` or `Pause`. */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  protected readonly baseClass = 'll-button--icon ll-play-button';
}

/**
 * Where a song is, and the way to move it. The line has what has played, and behind it what has
 * already arrived. While it is dragged the song does not move: `seek` comes once, at the end.
 *
 *   <ll-seek [value]="time()" [max]="duration()" [buffer]="buffered()" (seek)="audio.currentTime = $event" />
 */
@Component({
  selector: 'll-seek',
  exportAs: 'llSeek',
  template: `
    @if (times()) {
      <span class="ll-seek__time" aria-hidden="true">{{ time(shown()) }}</span>
    }
    <span class="ll-seek__track">
      <span class="ll-seek__buffer"></span>
      <span class="ll-seek__fill"></span>
      <input
        type="range"
        class="ll-seek__input"
        min="0"
        step="any"
        [max]="total()"
        [value]="shown()"
        [disabled]="disabled() || !total()"
        [attr.aria-label]="ariaLabel() ?? intl.seek"
        [attr.aria-valuetext]="intl.timeOf(time(shown()), time(total() || null))"
        (input)="drag($event)"
        (change)="commit($event)"
        (keydown)="onKeydown($event)"
      />
    </span>
    @if (times()) {
      <span class="ll-seek__time" aria-hidden="true">{{ time(total() || null) }}</span>
    }
  `,
  styleUrl: 'player.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-seek',
    // Time goes to the right in every language.
    dir: 'ltr',
    '[class.ll-seek--disabled]': 'disabled()',
    '[style.--ll-seek-played]': 'part(shown())',
    '[style.--ll-seek-buffer]': 'part(buffer())',
  },
})
export class LlSeek {
  protected readonly intl = inject(LlIntl);
  protected readonly time = llTime;

  /** Seconds played. */
  readonly value = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  /** Seconds it lasts. Without it, it cannot be moved. */
  readonly max = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  /** Seconds that are already here. */
  readonly buffer = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  /** Shows the time at both sides. */
  readonly times = input(true, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  /** The second to go to. */
  readonly seek = output<number>();

  protected readonly total = computed(() => {
    const max = this.max();
    return max > 0 && Number.isFinite(max) ? max : 0;
  });
  /**
   * Where the person has put it. After letting go it stays there until `value` moves, so the line
   * does not go back for a moment while the sound jumps.
   */
  private readonly held = signal<{ value: number; over: number | null } | null>(null);
  protected readonly shown = computed(() => {
    const held = this.held();
    const value = this.value();
    return held && (held.over === null || held.over === value) ? held.value : value;
  });

  protected part(seconds: number): number {
    const total = this.total();
    return total ? Math.max(0, Math.min(1, seconds / total)) || 0 : 0;
  }

  protected drag(event: Event): void {
    this.held.set({ value: Number((event.target as HTMLInputElement).value), over: null });
  }

  protected commit(event: Event): void {
    this.go(Number((event.target as HTMLInputElement).value));
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const back = event.key === 'ArrowLeft' || event.key === 'ArrowDown';
    if (!back && event.key !== 'ArrowRight' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    this.go(Math.max(0, Math.min(this.total(), this.shown() + (back ? -STEP : STEP))));
  }

  private go(value: number): void {
    this.held.set({ value, over: this.value() });
    this.seek.emit(value);
  }
}

/**
 * Three lines that move while something plays, and rest when it is paused.
 *
 *   <ll-playing [paused]="!playing()" />
 */
@Component({
  selector: 'll-playing',
  exportAs: 'llPlaying',
  template: '<i></i><i></i><i></i>',
  styleUrl: 'player.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-playing',
    role: 'img',
    '[class.ll-playing--paused]': 'paused()',
    '[attr.aria-label]': 'paused() ? intl.paused : intl.playing',
  },
})
export class LlPlaying {
  protected readonly intl = inject(LlIntl);
  readonly paused = input(false, { transform: booleanAttribute });
}

/**
 * The bar of what is playing, on the glass. With little room it keeps the cover, the names and the
 * controls, and `ll-seek` becomes the line of its top edge.
 *
 *   <ll-player aria-label="Player">
 *     <ll-cover [src]="song().cover" [name]="song().album" />
 *     <a llPlayerTitle routerLink="…">{{ song().name }}</a>
 *     <span llPlayerLine>{{ song().artist }}</span>
 *     <ng-container llPlayerControls>
 *       <button ll-icon-button="text" llPlayerWide aria-label="Previous">…</button>
 *       <button ll-play-button [playing]="playing()" (click)="toggle()"></button>
 *       <button ll-icon-button="text" aria-label="Next">…</button>
 *     </ng-container>
 *     <ll-seek [value]="time()" [max]="song().duration" (seek)="go($event)" />
 *     <ng-container llPlayerActions>…</ng-container>
 *   </ll-player>
 *
 * To change the song with a finger, the cover and the names go inside of an `ll-swipe`, in an
 * `llPlayerSong`:
 *
 *   <ll-swipe [previous]="before()" [current]="song()" [next]="after()" (swiped)="go($event)">
 *     <ng-template [llSwipePane]="song()" let-song>
 *       <div llPlayerSong>
 *         <ll-cover [src]="song.cover" [name]="song.album" loading="eager" />
 *         <a llPlayerTitle routerLink="…">{{ song.name }}</a>
 *         <span llPlayerLine>{{ song.artist }}</span>
 *       </div>
 *     </ng-template>
 *   </ll-swipe>
 */
@Component({
  selector: 'll-player',
  exportAs: 'llPlayer',
  template: `
    <div class="ll-player__bar">
      <div class="ll-player__swipe"><ng-content select="ll-swipe" /></div>
      <div class="ll-player__cover"><ng-content select="ll-cover" /></div>
      <div class="ll-player__names">
        <ng-content select="[llPlayerTitle]" />
        <ng-content select="[llPlayerLine]" />
      </div>
      <div class="ll-player__controls"><ng-content select="[llPlayerControls]" /></div>
      <div class="ll-player__seek"><ng-content select="ll-seek" /></div>
      <div class="ll-player__actions"><ng-content select="[llPlayerActions]" /></div>
    </div>
  `,
  styleUrl: 'player.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-player', role: 'region' },
})
export class LlPlayer {}

/** The cover and the names together, to move them. A press on any of it is one on its title. */
@Directive({ selector: '[llPlayerSong]', host: { class: 'll-player__song' } })
export class LlPlayerSong {}

/** Name of what is playing. */
@Directive({ selector: '[llPlayerTitle]', host: { class: 'll-player__title' } })
export class LlPlayerTitle {}

/** Second line of what is playing. */
@Directive({ selector: '[llPlayerLine]', host: { class: 'll-player__line' } })
export class LlPlayerLine {}

/** A control that only shows when there is room for it. */
@Directive({ selector: '[llPlayerWide]', host: { class: 'll-player__wide' } })
export class LlPlayerWide {}

export const LL_PLAYER = [
  LlPlayer,
  LlPlayerTitle,
  LlPlayerLine,
  LlPlayerWide,
  LlPlaySymbol,
  LlPlayButton,
  LlSeek,
  LlPlaying,
  LlPlayerSong,
] as const;

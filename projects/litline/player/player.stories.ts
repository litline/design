import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlIconButton } from '@litline/design/button';
import { LlCover } from '@litline/design/cover';
import { LlIcon } from '@litline/design/icon';
import { LL_PLAYER, LlSeek } from '@litline/design/player';
import { ALBUMS, SONGS } from '../docs/songs';
import preview from '../.storybook/preview';

@Component({
  selector: 'll-story-player',
  imports: [...LL_PLAYER, LlCover, LlIcon, LlIconButton],
  template: `
    <ll-player aria-label="Player">
      <ll-cover [src]="album.cover" [name]="album.name" />
      <span llPlayerTitle>{{ song().name }}</span>
      <span llPlayerLine>{{ song().artist }}</span>
      <ng-container llPlayerControls>
        <button ll-icon-button="text" llPlayerWide aria-label="Shuffle">
          <ll-icon>shuffle</ll-icon>
        </button>
        <button ll-icon-button="text" llPlayerWide aria-label="Previous" (click)="change(-1)">
          <ll-icon fill>skip_previous</ll-icon>
        </button>
        <button ll-play-button [playing]="playing()" (click)="playing.set(!playing())"></button>
        <button ll-icon-button="text" aria-label="Next" (click)="change(1)">
          <ll-icon fill>skip_next</ll-icon>
        </button>
        <button ll-icon-button="text" llPlayerWide aria-label="Repeat">
          <ll-icon>repeat</ll-icon>
        </button>
      </ng-container>
      <ll-seek
        [value]="time()"
        [max]="song().duration"
        [buffer]="time() + 50"
        (seek)="time.set($event)"
      />
      <ng-container llPlayerActions>
        <button ll-icon-button="text" aria-label="Favorite"><ll-icon>favorite</ll-icon></button>
        <button ll-icon-button="text" llPlayerWide aria-label="Queue">
          <ll-icon>queue_music</ll-icon>
        </button>
      </ng-container>
    </ll-player>
  `,
})
class StoryPlayer {
  protected readonly album = ALBUMS[0];
  protected readonly index = signal(1);
  protected readonly song = computed(() => SONGS[this.index()]);
  protected readonly playing = signal(true);
  protected readonly time = signal(74);

  constructor() {
    const timer = setInterval(() => {
      if (this.playing()) this.time.update((t) => (t + 0.25) % this.song().duration);
    }, 250);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
  protected change(by: number) {
    this.index.update((i) => (i + by + SONGS.length) % SONGS.length);
    this.time.set(0);
  }
}

const meta = preview.meta({
  title: 'Components/Player',
  component: LlSeek,
  subcomponents: {
    LlPlayer: LL_PLAYER[0],
    LlPlayButton: LL_PLAYER[4],
    LlPlaying: LL_PLAYER[6],
  },
  decorators: [moduleMetadata({ imports: [...LL_PLAYER, StoryPlayer] })],
  parameters: {
    docs: {
      description: {
        component:
          'The pieces of a player: the bar, the button, the time and the mark of what is playing. They play nothing: ' +
          'they show the state they are given and say what was asked for. Import from `@litline/design/player`.',
      },
    },
  },
  args: { value: 74, max: 243, buffer: 130, times: true, disabled: false },
});

export const Bar = meta.story({ render: () => ({ template: `<ll-story-player />` }) });

export const Phone = meta.story({
  parameters: {
    docs: { description: { story: 'It looks at its own width, not at the one of the screen.' } },
  },
  render: () => ({ template: `<ll-story-player style="display: block; max-width: 375px" />` }),
});

export const Time = meta.story({
  render: (args) => ({
    props: args,
    template: `<ll-seek style="max-width: 520px" [value]="value" [max]="max" [buffer]="buffer" [times]="times"
      [disabled]="disabled" (seek)="value = $event" />`,
  }),
});

export const Button = meta.story({
  render: () => ({
    props: { playing: false },
    template: `
      <div class="ll-story-row">
        <button ll-play-button size="lg" [playing]="playing" (click)="playing = !playing"></button>
        <button ll-play-button [playing]="playing" (click)="playing = !playing"></button>
        <button ll-play-button="outlined" size="sm" [playing]="playing" (click)="playing = !playing"></button>
        <button ll-play-button playing waiting></button>
        <ll-playing />
        <ll-playing paused />
      </div>`,
  }),
});

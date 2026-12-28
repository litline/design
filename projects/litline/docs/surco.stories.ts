import { moveItemInArray } from '@angular/cdk/drag-drop';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { LL_BOTTOM_NAV } from '@litline/design/bottom-nav';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LL_COVER } from '@litline/design/cover';
import { LlGlyph } from '@litline/design/glyph';
import { LlGroove } from '@litline/design/groove';
import { LlIcon } from '@litline/design/icon';
import { LL_LIST } from '@litline/design/list';
import { LlLogo } from '@litline/design/logo';
import { LL_PLAYER } from '@litline/design/player';
import { LL_REORDER, LlReorderEvent } from '@litline/design/reorder';
import { LL_SHELF } from '@litline/design/shelf';
import { LL_TRACKS, LlTrackState } from '@litline/design/tracks';
import preview from '../.storybook/preview';
import { ALBUMS, Song, SONGS } from './songs';

@Component({
  selector: 'surco-app',
  imports: [
    ...LL_BOTTOM_NAV,
    LlButton,
    LlIconButton,
    ...LL_COVER,
    LlGlyph,
    LlGroove,
    LlIcon,
    ...LL_LIST,
    LlLogo,
    ...LL_PLAYER,
    ...LL_REORDER,
    ...LL_SHELF,
    ...LL_TRACKS,
  ],
  templateUrl: './surco.html',
  styleUrl: './surco.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SurcoApp {
  readonly screen = input(0);
  readonly now = input(false);

  readonly screens = [
    { icon: 'home', label: 'Home' },
    { icon: 'artist', label: 'Artists' },
    { icon: 'search', label: 'Search' },
    { icon: 'tune', label: 'Explore' },
    { icon: 'library_music', label: 'Yours' },
  ];
  readonly artists = ['Sala Norte', 'Clara Vidal', 'Los Terrados', 'Media Pensión'];
  readonly albums = ALBUMS;
  readonly night = [ALBUMS[4], ALBUMS[1], ALBUMS[6], ALBUMS[5]];
  readonly album = ALBUMS[0];
  readonly songs = SONGS;

  readonly here = linkedSignal(this.screen);
  readonly open = linkedSignal(this.now);
  readonly queue = signal(SONGS.filter((song) => !song.gone));
  readonly current = signal(2);
  readonly song = computed(() => SONGS.find((song) => song.id === this.current())!);
  readonly playing = signal(true);
  readonly time = signal(96);

  constructor() {
    const timer = setInterval(() => {
      if (!this.playing()) return;
      if (this.time() >= this.song().duration) this.change(1);
      else this.time.update((time) => time + 0.25);
    }, 250);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  stateOf(song: Song): LlTrackState | null {
    if (song.id !== this.current()) return null;
    return this.playing() ? 'playing' : 'paused';
  }
  toggle(song: Song): void {
    if (song.id === this.current()) return this.playing.set(!this.playing());
    this.current.set(song.id);
    this.time.set(0);
    this.playing.set(true);
  }
  change(by: number): void {
    const queue = this.queue();
    const index = queue.findIndex((song) => song.id === this.current());
    this.current.set(queue[(index + by + queue.length) % queue.length].id);
    this.time.set(0);
  }
  move({ from, to }: LlReorderEvent): void {
    this.queue.update((songs) => {
      const next = [...songs];
      moveItemInArray(next, from, to);
      return next;
    });
  }
}

const meta = preview.meta({
  title: 'Pages/Surco',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
});
const page = (inputs: string) => () => ({
  moduleMetadata: { imports: [SurcoApp] },
  template: `<surco-app ${inputs} />`,
});

export const Home = meta.story({ render: page('') });
export const Album = meta.story({ render: page('[screen]="1"') });
export const Playing = meta.story({ render: page('[now]="true"') });

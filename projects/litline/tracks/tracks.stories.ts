import { moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, signal } from '@angular/core';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlIconButton } from '@litline/design/button';
import { LlCover } from '@litline/design/cover';
import { LlIcon } from '@litline/design/icon';
import { LL_REORDER, LlReorderEvent } from '@litline/design/reorder';
import { LL_TRACKS, LlTrackState } from '@litline/design/tracks';
import { ALBUMS, Song, SONGS } from '../docs/songs';
import preview from '../.storybook/preview';

@Component({
  selector: 'll-story-tracks',
  imports: [...LL_TRACKS, ...LL_REORDER, LlIcon, LlIconButton],
  template: `
    <ol ll-track-list llReorder (reordered)="move($event)">
      @for (song of songs(); track song.id) {
        <li
          ll-track
          llReorderItem
          [number]="$index + 1"
          [name]="song.name"
          [duration]="song.duration"
          [state]="stateOf(song)"
          [onDevice]="!!song.kept"
          [disabled]="!!song.gone"
          (toggled)="toggle(song)"
        >
          <button llReorderHandle llTrackStart></button>
          <span llTrackLine>{{ song.artist }}</span>
          <button llTrackAction ll-icon-button="text" size="sm" aria-label="More">
            <ll-icon>more_horiz</ll-icon>
          </button>
        </li>
      }
    </ol>
  `,
})
class StoryTracks {
  protected readonly songs = signal(SONGS);
  protected readonly current = signal(2);
  protected readonly playing = signal(true);

  protected stateOf(song: Song): LlTrackState | null {
    if (song.id !== this.current()) return null;
    return this.playing() ? 'playing' : 'paused';
  }
  protected toggle(song: Song) {
    this.playing.set(song.id !== this.current() || !this.playing());
    this.current.set(song.id);
  }
  protected move({ from, to }: LlReorderEvent) {
    this.songs.update((songs) => {
      const next = [...songs];
      moveItemInArray(next, from, to);
      return next;
    });
  }
}

const meta = preview.meta({
  title: 'Components/Tracks',
  component: LL_TRACKS[1],
  subcomponents: { LlReorder: LL_REORDER[0] },
  decorators: [moduleMetadata({ imports: [...LL_TRACKS, LlCover, StoryTracks] })],
  parameters: {
    docs: {
      description: {
        component:
          'Songs of a record, a list or a queue. A press anywhere on the row plays it. ' +
          'Import from `@litline/design/tracks`, and from `@litline/design/reorder` what puts any list in order.',
      },
    },
  },
});

export const Album = meta.story({
  render: () => ({
    props: { songs: SONGS },
    template: `
      <ol ll-track-list style="max-width: 720px">
        @for (song of songs; track song.id) {
          <li ll-track [number]="$index + 1" [name]="song.name" [duration]="song.duration"
            [state]="$index === 1 ? 'playing' : null" [onDevice]="!!song.kept" [disabled]="!!song.gone">
            <span llTrackLine>{{ song.artist }}</span>
          </li>
        }
      </ol>`,
  }),
});

export const InOrder = meta.story({
  name: 'Put in order',
  parameters: {
    docs: {
      description: { story: 'Drag a row by its handle, or press the up and down arrows on it.' },
    },
  },
  render: () => ({
    template: `<ll-story-tracks style="display: block; max-width: 720px" />`,
  }),
});

export const WithCovers = meta.story({
  name: 'With covers',
  render: () => ({
    props: { songs: SONGS.slice(0, 4), albums: ALBUMS },
    template: `
      <ol ll-track-list style="max-width: 520px">
        @for (song of songs; track song.id) {
          <li ll-track [name]="song.name" [duration]="song.duration" [state]="$first ? 'paused' : null">
            <ll-cover [src]="albums[$index].cover" [name]="albums[$index].name" />
            <span llTrackLine>{{ song.artist }}</span>
          </li>
        }
      </ol>`,
  }),
});

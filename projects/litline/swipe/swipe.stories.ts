import { Component, computed, signal } from '@angular/core';
import { moduleMetadata } from '@storybook/angular-vite';
import { LlIconButton } from '@litline/design/button';
import { LlCover } from '@litline/design/cover';
import { LlIcon } from '@litline/design/icon';
import { LL_PLAYER } from '@litline/design/player';
import { LL_SWIPE, LlSwipe, LlSwipeSide } from '@litline/design/swipe';
import { ALBUMS } from '../docs/songs';
import preview from '../.storybook/preview';

@Component({
  selector: 'll-story-swipe',
  imports: [...LL_PLAYER, ...LL_SWIPE, LlCover, LlIcon, LlIconButton],
  template: `
    <ll-swipe
      style="max-width: 320px"
      [previous]="albums[index() - 1]"
      [current]="album()"
      [next]="albums[index() + 1]"
      (swiped)="go($event)"
    >
      <ng-template [llSwipePane]="album()" let-album>
        <ll-cover [src]="album.cover" [name]="album.name" loading="eager" />
      </ng-template>
    </ll-swipe>
    <ll-player aria-label="Player" style="margin-top: 32px; max-width: 420px">
      <ll-swipe
        [previous]="albums[index() - 1]"
        [current]="album()"
        [next]="albums[index() + 1]"
        (swiped)="go($event)"
      >
        <ng-template [llSwipePane]="album()" let-album>
          <div llPlayerSong>
            <ll-cover [src]="album.cover" [name]="album.name" loading="eager" />
            <span llPlayerTitle>{{ album.name }}</span>
            <span llPlayerLine>{{ album.artist }}</span>
          </div>
        </ng-template>
      </ll-swipe>
      <ng-container llPlayerControls>
        <button ll-icon-button="text" aria-label="Previous" (click)="go('previous')">
          <ll-icon fill>skip_previous</ll-icon>
        </button>
        <button ll-icon-button="text" aria-label="Next" (click)="go('next')">
          <ll-icon fill>skip_next</ll-icon>
        </button>
      </ng-container>
    </ll-player>
  `,
})
class StorySwipe {
  protected readonly albums = ALBUMS;
  protected readonly index = signal(1);
  protected readonly album = computed(() => ALBUMS[this.index()]);

  protected go(side: LlSwipeSide) {
    const to = this.index() + (side === 'next' ? 1 : -1);
    this.index.set(Math.max(0, Math.min(ALBUMS.length - 1, to)));
  }
}

const meta = preview.meta({
  title: 'Components/Swipe',
  component: LlSwipe,
  decorators: [moduleMetadata({ imports: [StorySwipe] })],
  parameters: {
    docs: {
      description: {
        component:
          'One thing of a row, that a finger moves to the next one or the one before. It follows the finger, takes a ' +
          'short throw as well as a long drag, and slides the same way when a button changes it. With a mouse it does ' +
          'not drag: there have to be buttons. Import from `@litline/design/swipe`.',
      },
    },
  },
});

export const Covers = meta.story({ render: () => ({ template: `<ll-story-swipe />` }) });

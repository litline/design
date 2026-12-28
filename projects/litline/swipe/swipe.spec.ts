import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LL_SWIPE, LlSwipeSide } from './swipe';

const WIDTH = 300;

@Component({
  imports: [...LL_SWIPE],
  template: `
    <ll-swipe
      [previous]="songs()[index() - 1]"
      [current]="songs()[index()]"
      [next]="songs()[index() + 1]"
      [disabled]="disabled()"
      (swiped)="go($event)"
    >
      <ng-template [llSwipePane]="song()" let-song let-current="current">
        <a href="#x">{{ song }}{{ current ? '!' : '' }}</a>
      </ng-template>
    </ll-swipe>
  `,
})
class Host {
  readonly songs = signal(['one', 'two', 'three', 'four']);
  readonly index = signal(1);
  readonly disabled = signal(false);
  readonly song = computed(() => this.songs()[this.index()]);
  readonly swiped: LlSwipeSide[] = [];
  obeys = true;

  go(side: LlSwipeSide) {
    this.swiped.push(side);
    if (this.obeys) this.index.update((index) => index + (side === 'next' ? 1 : -1));
  }
}

describe('LlSwipe', () => {
  /** From where and to where each slide went. */
  let slides: { from: string; duration: number }[];

  beforeEach(() => {
    slides = [];
    HTMLElement.prototype.animate = function (frames, options) {
      const [{ translate }] = frames as Keyframe[];
      slides.push({ from: `${translate}`, duration: (options as { duration: number }).duration });
      return { cancel() {}, playState: 'finished' } as unknown as Animation;
    };
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(WIDTH);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
  });

  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const swipe = element.querySelector<HTMLElement>('ll-swipe')!;
    const rail = element.querySelector<HTMLElement>('.ll-swipe__rail')!;
    let now = 0;
    const point = (type: string, x: number, y = 0, after = 200, pointerType = 'touch') => {
      const event = new PointerEvent(type, {
        ...{ clientX: x, clientY: y, pointerId: 1, pointerType, bubbles: true },
      });
      Object.defineProperty(event, 'timeStamp', { value: (now += after) });
      swipe.dispatchEvent(event);
    };
    return {
      fixture,
      host: fixture.componentInstance,
      rail,
      point,
      panes: () => [...element.querySelectorAll<HTMLElement>('.ll-swipe__pane')],
      texts: () =>
        [...element.querySelectorAll('.ll-swipe__pane')].map((e) => e.textContent!.trim()),
      /** The first move only says which axis it is. */
      drag: async (to: number, after = 200, pointerType = 'touch') => {
        point('pointerdown', 200, 0, 200, pointerType);
        point('pointermove', 200 + Math.sign(to) * 10, 0, after, pointerType);
        point('pointermove', 200 + Math.sign(to) * 10 + to, 0, after, pointerType);
        point('pointerup', 200 + Math.sign(to) * 10 + to, 0, 1, pointerType);
        await fixture.whenStable();
      },
    };
  }

  it('has the others at its sides, only to be seen', async () => {
    const { host, fixture, panes, texts } = await create();
    expect(texts()).toEqual(['one', 'two!', 'three']);
    expect(panes().map((pane) => pane.hasAttribute('inert'))).toEqual([true, false, true]);
    host.index.set(0);
    await fixture.whenStable();
    expect(texts()).toEqual(['one!', 'two']);
  });

  it('follows the finger, and goes on from there when it is let go', async () => {
    const { host, fixture, rail, point, panes, texts } = await create();
    const [, , three] = panes();
    point('pointerdown', 200);
    point('pointermove', 195);
    expect(rail.style.translate).toBe('');
    point('pointermove', 190);
    point('pointermove', 90);
    expect(rail.style.translate).toBe('-100px');
    expect(host.swiped).toEqual([]);
    point('pointerup', 90);
    await fixture.whenStable();

    expect(host.swiped).toEqual(['next']);
    expect(texts()).toEqual(['two', 'three!', 'four']);
    // The same element, with its image already in it
    expect(panes()[1]).toBe(three);
    expect(rail.style.translate).toBe('');
    expect(slides.map(({ from }) => from)).toEqual([`${WIDTH - 100}px`]);
  });

  it('changes with a short throw, as fast as it was, and not with a short and slow drag', async () => {
    const { host, drag } = await create();
    await drag(-40);
    expect(host.swiped).toEqual([]);
    expect(slides).toEqual([{ from: '-40px', duration: 380 }]);

    await drag(60, 20);
    expect(host.swiped).toEqual(['previous']);
    expect(slides[1].from).toBe(`${60 - WIDTH}px`);
    expect(slides[1].duration).toBeLessThan(380);
  });

  it('does not change when it is thrown back', async () => {
    const { host, fixture, point } = await create();
    point('pointerdown', 200);
    point('pointermove', 190);
    point('pointermove', 40);
    point('pointermove', 60, 0, 10);
    point('pointermove', 90, 0, 10);
    point('pointerup', 90, 0, 1);
    await fixture.whenStable();
    expect(host.swiped).toEqual([]);
  });

  it('only gives a little where there is nothing', async () => {
    const { host, fixture, rail, point } = await create();
    host.index.set(0);
    await fixture.whenStable();
    slides = [];
    point('pointerdown', 0);
    point('pointermove', 10);
    point('pointermove', 1010);
    expect(parseFloat(rail.style.translate)).toBeLessThan(WIDTH * 0.4);
    point('pointerup', 1010);
    await fixture.whenStable();
    expect(host.swiped).toEqual([]);
    expect(rail.style.translate).toBe('');
    expect(slides).toHaveLength(1);
  });

  it('leaves the page what is for it, and forgets what the system takes', async () => {
    const { host, fixture, rail, point } = await create();
    point('pointerdown', 200);
    point('pointermove', 192, 20);
    point('pointermove', 20, 20);
    expect(rail.style.translate).toBe('');
    point('pointerup', 20, 20);

    // As the gesture to go back of Android
    point('pointerdown', 200);
    point('pointermove', 210);
    point('pointermove', 400);
    expect(rail.style.translate).toBe('190px');
    point('pointercancel', 0);
    await fixture.whenStable();
    expect(host.swiped).toEqual([]);
    expect(rail.style.translate).toBe('');
  });

  it('is not for a mouse, nor while it is disabled', async () => {
    const { host, fixture, drag } = await create();
    await drag(-200, 200, 'mouse');
    host.disabled.set(true);
    await fixture.whenStable();
    await drag(-200);
    expect(host.swiped).toEqual([]);
  });

  it('goes back when nobody obeys', async () => {
    const { host, rail, drag, texts } = await create();
    host.obeys = false;
    await drag(-200);
    expect(host.swiped).toEqual(['next']);
    expect(texts()).toEqual(['one', 'two!', 'three']);
    expect(rail.style.translate).toBe('');
    expect(slides.map(({ from }) => from)).toEqual(['-200px']);
  });

  it('slides also when somebody else changes it, and appears when it was not at a side', async () => {
    const { host, fixture, panes } = await create();
    host.index.set(2);
    await fixture.whenStable();
    expect(slides.map(({ from }) => from)).toEqual([`${WIDTH}px`]);
    host.index.set(0);
    await fixture.whenStable();
    expect(slides).toHaveLength(1);
    expect(panes()[0].classList).toContain('ll-swipe__pane--new');
  });

  it('goes to the side that was asked for in a row of two', async () => {
    const { host, fixture, drag } = await create();
    // `one` is before and after
    host.songs.set(['one', 'two', 'one', 'two']);
    await fixture.whenStable();
    slides = [];
    await drag(100);
    expect(slides.map(({ from }) => from)).toEqual([`${100 - WIDTH}px`]);
  });

  it('only changes, without sliding, for whoever does not want movement', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
    const { host, drag } = await create();
    await drag(-200);
    expect(host.index()).toBe(2);
    expect(slides).toEqual([]);
  });
});

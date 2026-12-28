import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { appLogo, LIGHT_WAVE, litline, LL_APPS } from './drawing';
import { LlLogo } from './logo';
import type { LlAppName } from './drawing';

@Component({
  imports: [LlLogo],
  template: `<ll-logo
    [app]="app()"
    [loading]="loading()"
    [size]="size()"
    [through]="through()"
    (settled)="settled = settled + 1"
  />`,
})
class Host {
  readonly app = signal<LlAppName | null>(null);
  readonly loading = signal(false);
  readonly size = signal(48);
  readonly through = signal(false);
  settled = 0;
}

describe('LlLogo', () => {
  let now = 0;
  // Angular asks for frames too, so each one is cancelled by its id.
  const frames = new Map<number, FrameRequestCallback>();
  let id = 0;
  let reduced = false;

  beforeEach(() => {
    now = 1000;
    frames.clear();
    reduced = false;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((f) => {
      frames.set(++id, f);
      return id;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(
      (frame) => void frames.delete(frame),
    );
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) => ({ matches: reduced && query.includes('reduced-motion') }) as MediaQueryList,
    );
  });
  afterEach(() => vi.restoreAllMocks());

  function create(setup?: (host: Host) => void) {
    const fixture = TestBed.createComponent(Host);
    setup?.(fixture.componentInstance);
    fixture.detectChanges();
    const element = fixture.nativeElement.querySelector('ll-logo') as HTMLElement;
    return {
      fixture,
      host: fixture.componentInstance,
      element,
      drawn: () => [...element.querySelectorAll('path')].map((p) => p.getAttribute('d')),
      /** Runs the animation for some ms, or until it stops. */
      advance: (ms: number) => {
        fixture.detectChanges();
        for (const end = now + ms; now < end && frames.size;) {
          now += 16;
          const due = [...frames.values()];
          frames.clear();
          due.forEach((f) => f(now));
        }
        fixture.detectChanges();
      },
    };
  }
  const paths = (name: LlAppName | null, compact = false) =>
    (name ? appLogo(LL_APPS[name], compact) : litline(compact)).map((s) => s.d);

  it('shows the first logo at once', () => {
    const { drawn, element } = create((host) => host.app.set('bia'));
    expect(drawn()).toEqual(paths('bia'));
    expect(element.getAttribute('aria-label')).toBe('Bia');
    expect(frames.size).toBe(0);
  });

  it('turns into an app and settles', () => {
    const { host, drawn, advance } = create();
    expect(drawn()).toEqual(paths(null));
    host.app.set('vitral');
    advance(600);
    expect(drawn()).not.toEqual(paths(null));
    expect(drawn()).not.toEqual(paths('vitral'));
    advance(3000);
    expect(drawn()).toEqual(paths('vitral'));
    expect(frames.size).toBe(0);
    expect(host.settled).toBe(2);
  });

  it('ends in the last app asked for, even in the middle of a change', () => {
    const { host, drawn, advance } = create();
    host.app.set('bia');
    advance(700);
    host.app.set('block-io');
    advance(300);
    host.app.set('vitral');
    advance(8000);
    expect(drawn()).toEqual(paths('vitral'));
  });

  /** Whether some frame until the end is the logo of an app, still or as the start of another. */
  function passes(app: LlAppName, page: ReturnType<typeof create>) {
    const own = paths(app).at(-1);
    let seen = false;
    page.fixture.detectChanges();
    for (let i = 0; i < 1000 && frames.size; i++) {
      page.advance(16);
      if (page.drawn().at(-1) === own && frames.size) seen = true;
    }
    return seen;
  }

  it('goes straight from an app to the one built on it, and back', () => {
    const page = create((h) => h.app.set('vitral'));
    page.host.app.set('surco');
    page.advance(1000);
    expect(page.element.querySelector('.ll-logo__light')).toBeNull();
    page.advance(1500);
    expect(page.drawn()).toEqual(paths('surco'));

    page.host.app.set('vitral');
    page.advance(800);
    expect(page.element.querySelector('.ll-logo__light')).toBeNull();
    page.advance(2000);
    expect(page.drawn()).toEqual(paths('vitral'));
    expect(frames.size).toBe(0);
  });

  it('passes through the app below only when asked', () => {
    const direct = create();
    direct.host.app.set('surco');
    expect(passes('vitral', direct)).toBe(false);
    expect(direct.drawn()).toEqual(paths('surco'));

    const first = create((h) => h.through.set(true));
    const before = first.host.settled;
    first.host.app.set('surco');
    first.fixture.detectChanges();
    // It never says the name of the app it passes through.
    expect(first.element.getAttribute('aria-label')).toBe('Surco');
    expect(passes('vitral', first)).toBe(true);
    expect(first.drawn()).toEqual(paths('surco'));
    expect(first.host.settled).toBe(before + 1);
  });

  it('turns back in the middle of any change', () => {
    const { host, drawn, advance } = create((h) => h.through.set(true));
    host.app.set('surco');
    advance(2600);
    host.app.set('bia');
    advance(9000);
    expect(drawn()).toEqual(paths('bia'));
    host.app.set('surco');
    advance(500);
    host.app.set(null);
    advance(9000);
    expect(drawn()).toEqual(paths(null));
  });

  it('waits as Litline while loading, then turns into the app', () => {
    const { host, element, drawn, advance } = create((h) => {
      h.app.set('bia');
      h.loading.set(true);
    });
    expect(element.getAttribute('aria-busy')).toBe('true');
    expect(element.getAttribute('aria-label')).toBe('Litline');
    const radius = () => element.querySelector('radialGradient')!.getAttribute('r');
    const before = radius();
    advance(5000);
    expect(drawn()).toEqual(paths(null));
    expect(radius()).not.toBe(before);
    host.loading.set(false);
    advance(6000);
    expect(drawn()).toEqual(paths('bia'));
    expect(radius()).toBe(before);
    expect(element.getAttribute('aria-busy')).toBeNull();
  });

  it.each([300, 1000, 1700, 2500])('ends its waves without a jump after %i ms', (wait) => {
    const { host, element, advance } = create((h) => {
      h.app.set('bia');
      h.loading.set(true);
    });
    const read = () => ({
      radius: Number(element.querySelector('radialGradient')!.getAttribute('r')),
      ink: [...element.querySelectorAll('.ll-logo__ink')].map((p) =>
        Number(p.getAttribute('opacity') ?? 1),
      ),
    });
    advance(wait);
    host.loading.set(false);
    let before = read();
    for (let i = 0; i < 200 && !element.querySelector('.ll-logo__core'); i++) {
      advance(16);
      if (element.querySelector('.ll-logo__core')) break;
      const now = read();
      // The gradient repeats, so a full turn is no movement.
      const step = Math.abs(now.radius - before.radius);
      expect(Math.min(step, LIGHT_WAVE.length - step)).toBeLessThan(0.3);
      now.ink.forEach((v, k) => expect(Math.abs(v - before.ink[k])).toBeLessThan(0.07));
      before = now;
    }
    expect(before.ink).toEqual([1, 1]);
    expect(element.querySelector('.ll-logo__core')).not.toBeNull();
  });

  it('changes at once with reduced motion', () => {
    reduced = true;
    const { host, fixture, drawn } = create();
    host.app.set('block-io');
    fixture.detectChanges();
    expect(drawn()).toEqual(paths('block-io'));
    host.loading.set(true);
    fixture.detectChanges();
    expect(drawn()).toEqual(paths(null));
    expect(frames.size).toBe(0);
  });

  it('uses the compact drawing below 40 px', () => {
    const { drawn } = create((host) => host.size.set(24));
    expect(drawn()).toEqual(paths(null, true));
  });

  it('gives each logo its own gradient', () => {
    const [a, b] = [create(), create()].map(
      ({ element }) => element.querySelector('radialGradient')!.id,
    );
    expect(a).not.toBe(b);
  });
});

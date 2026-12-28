import {
  appLogo,
  handover,
  LIGHT_COLORS,
  lightStops,
  litline,
  LL_APPS,
  transition,
  waveRadii,
} from './drawing';

const numbers = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('logo drawing', () => {
  const apps = Object.entries(LL_APPS);

  it.each(apps)('%s follows the formula: two thin strokes and one core', (_, app) => {
    expect(appLogo(app).map((s) => s.part)).toEqual(['ink', 'ink', 'core']);
  });

  for (const compact of [false, true]) {
    it.each(apps)(
      `%s starts as Litline and ends as its own logo (compact: ${compact})`,
      (_, app) => {
        expect(transition(app, 0, compact)).toEqual(litline(compact));
        expect(transition(app, 1, compact)).toEqual(appLogo(app, compact));

        // The last moment before the end already has the core in place.
        const core = transition(app, 0.99999, compact).at(-1)!;
        const rest = appLogo(app, compact).at(-1)!;
        expect(core.part).toBe('core');
        numbers(core.d).forEach((value, i) => expect(value).toBeCloseTo(numbers(rest.d)[i], 1));
        expect(core.width).toBeCloseTo(rest.width, 1);
      },
    );

    it.each(apps)(`%s never draws a broken frame (compact: ${compact})`, (_, app) => {
      for (let i = 0; i <= 200; i++) {
        for (const shape of transition(app, i / 200, compact)) {
          expect(shape.d + shape.transform).not.toMatch(/NaN|undefined|Infinity/);
          expect(shape.width).toBeGreaterThanOrEqual(0);
        }
      }
    });
  }

  // Any app can be built on any other, also on one whose core is a face.
  const pairs = apps.flatMap(([a, from]) =>
    apps.filter(([b]) => a !== b).map(([b, to]) => [a, b, from, to] as const),
  );
  it.each(pairs)('goes from %s to %s without a jump at the ends', (_a, _b, from, to) => {
    for (const compact of [false, true]) {
      expect(handover(from, to, 0, compact)).toEqual(appLogo(from, compact));
      expect(handover(from, to, 1, compact)).toEqual(appLogo(to, compact));
      for (const [t, app] of [
        [0.00001, from],
        [0.99999, to],
      ] as const) {
        const core = handover(from, to, t, compact).at(-1)!;
        const rest = appLogo(app, compact).at(-1)!;
        expect(core.width).toBeCloseTo(rest.width, 1);
        // The line can leave by either end, so its points can come in the other order.
        const sorted = (d: string) => numbers(d).sort((a, b) => a - b);
        const [near, there] = [sorted(core.d), sorted(rest.d)];
        expect(near[0]).toBeCloseTo(there[0], 0);
        expect(near.at(-1)).toBeCloseTo(there.at(-1)!, 0);
      }
      for (let i = 0; i <= 100; i++) {
        for (const shape of handover(from, to, i / 100, compact)) {
          expect(shape.d).not.toMatch(/NaN|undefined|Infinity/);
        }
      }
    }
  });

  it('closes the ramp of colors, so waves never show a seam', () => {
    for (const colors of Object.values(LIGHT_COLORS)) {
      const stops = lightStops(colors);
      expect(stops.at(0)!.color).toBe(stops.at(-1)!.color);
      expect(stops.map((s) => s.color)).toEqual(expect.arrayContaining([...colors]));
      expect(stops.map((s) => s.offset)).toEqual(stops.map((s) => s.offset).sort((a, b) => a - b));
    }
    expect(waveRadii(0)).toEqual(waveRadii(1));
  });
});

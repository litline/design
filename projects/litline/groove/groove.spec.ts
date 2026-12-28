import { TestBed } from '@angular/core/testing';
import { LlGroove } from './groove';
import { INNER, lengthAt, NEEDLE, OUTER, spiral, tipAt, TURNS } from './spiral';

describe('LlGroove', () => {
  const points = [...spiral().matchAll(/([\d.]+) ([\d.]+)/g)].map(([, x, y]) => [+x, +y]);

  it('goes from the edge to the label', () => {
    const radius = ([x, y]: number[]) => Math.hypot(x - 50, y - 50);
    expect(radius(points[0])).toBeCloseTo(OUTER, 1);
    expect(radius(points.at(-1)!)).toBeCloseTo(INNER, 1);
  });

  it.each([0, 0.13, 0.5, 0.875, 1])('lights the line exactly up to the needle at %d', (part) => {
    // Walk the line for as long as it is lit and turn the record: there is the needle.
    const steps = points
      .slice(1)
      .map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    const total = steps.reduce((a, b) => a + b);
    let left = lengthAt(part) * total;
    let i = 0;
    while (i < steps.length - 1 && left > steps[i]) left -= steps[i++];
    const k = Math.min(1, left / steps[i]);
    const lit = [0, 1].map((c) => points[i][c] + (points[i + 1][c] - points[i][c]) * k - 50);
    const turn = part * TURNS * 2 * Math.PI;
    const [x, y] = [
      50 + lit[0] * Math.cos(turn) - lit[1] * Math.sin(turn),
      50 + lit[0] * Math.sin(turn) + lit[1] * Math.cos(turn),
    ];
    const tip = tipAt(part);
    expect(Math.hypot(x - tip[0], y - tip[1])).toBeLessThan(0.6);
    expect((Math.atan2(tip[1] - 50, tip[0] - 50) * 180) / Math.PI).toBeCloseTo(NEEDLE);
  });

  it('draws something with no song, or before it knows how long it is', async () => {
    const fixture = TestBed.createComponent(LlGroove);
    for (const [value, max] of [
      [0, 0],
      [NaN, NaN],
      [20, Infinity],
      [500, 100],
    ]) {
      fixture.componentRef.setInput('value', value);
      fixture.componentRef.setInput('max', max);
      await fixture.whenStable();
      expect(fixture.nativeElement.innerHTML).not.toMatch(/NaN|Infinity/);
    }
  });
});

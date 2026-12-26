import { TestBed } from '@angular/core/testing';
import { LlHue } from '@litline/design/core';
import { LlRule } from './rule';

async function draw(all: LlHue[][], none: LlHue[] = []) {
  const fixture = TestBed.createComponent(LlRule);
  fixture.componentRef.setInput('all', all);
  fixture.componentRef.setInput('none', none);
  await fixture.whenStable();
  return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.ll-rule__line'));
}
const isNone = (line: HTMLElement) => line.classList.contains('ll-rule__line--none');
const colors = (line: HTMLElement) =>
  Array.from(line.querySelectorAll('i'), (i) => i.style.background);

describe('LlRule', () => {
  it('draws one line per condition and a dotted one for exclusions', async () => {
    const lines = await draw([['green'], ['orange', 'yellow']], ['gray', 'pink']);
    expect(lines.map(isNone)).toEqual([false, false, true]);
    expect(colors(lines[0])).toEqual(['var(--ll-green)']);
    // "Any of these" shares the line.
    expect(colors(lines[1])).toEqual(['var(--ll-orange)', 'var(--ll-yellow)']);
  });

  it('keeps the exclusion with any number of conditions', async () => {
    for (let n = 0; n <= 9; n++) {
      for (const none of [[], ['gray']] as LlHue[][]) {
        const lines = await draw(
          Array.from({ length: n }, () => ['blue'] as LlHue[]),
          none,
        );
        expect(lines.length).toBeGreaterThan(0);
        expect(lines.length).toBeLessThanOrEqual(5);
        expect(isNone(lines.at(-1)!)).toBe(none.length > 0 || n === 0);
      }
    }
  });
});

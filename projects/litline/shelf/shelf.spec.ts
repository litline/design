import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LL_SHELF } from './shelf';

@Component({
  imports: [...LL_SHELF],
  template: `<ll-shelf label="Just in"><button>One</button><button>Two</button></ll-shelf>`,
})
class Host {}

describe('LlShelf', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const row = host.querySelector<HTMLElement>('.ll-shelf__row')!;
    // There is no layout in these tests, so the sizes are said by hand.
    const size = async (seen: number, whole: number, left: number) => {
      Object.defineProperty(row, 'clientWidth', { value: seen, configurable: true });
      Object.defineProperty(row, 'scrollWidth', { value: whole, configurable: true });
      Object.defineProperty(row, 'scrollLeft', { value: left, configurable: true });
      row.dispatchEvent(new Event('scroll'));
      await fixture.whenStable();
      return [...host.querySelectorAll<HTMLButtonElement>('.ll-shelf__arrows button')].map(
        (arrow) => !arrow.disabled,
      );
    };
    return { host, row, size };
  }

  it('names its row', async () => {
    const { host, row } = await render();
    const label = host.querySelector('h2')!;
    expect(label.textContent).toBe('Just in');
    expect(row.getAttribute('aria-labelledby')).toBe(label.id);
  });

  it('has arrows only when something is left out, and only the ones that go somewhere', async () => {
    const { size } = await render();
    expect(await size(400, 400, 0)).toEqual([]);
    expect(await size(400, 1000, 0)).toEqual([false, true]);
    expect(await size(400, 1000, 300)).toEqual([true, true]);
    expect(await size(400, 1000, 600)).toEqual([true, false]);
    // From right to left the browser counts down.
    expect(await size(400, 1000, -600)).toEqual([true, false]);
  });
});

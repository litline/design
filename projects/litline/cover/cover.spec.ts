import { TestBed } from '@angular/core/testing';
import { LlCover } from './cover';
import { coverGrooves } from './grooves';

describe('LlCover', () => {
  async function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(LlCover);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
    return { fixture, host: fixture.nativeElement as HTMLElement };
  }

  it('draws the name when the image fails, and tries again with another one', async () => {
    const { fixture, host } = await render({ src: '/gone.webp', name: 'Night shift' });
    expect(host.querySelector('svg')).toBeNull();
    host.querySelector('img')!.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelectorAll('path').length).toBeGreaterThan(5);

    fixture.componentRef.setInput('src', '/other.webp');
    await fixture.whenStable();
    expect(host.querySelector('img')!.getAttribute('src')).toBe('/other.webp');
  });

  it('is only announced when it has a label', async () => {
    const { fixture, host } = await render({ name: 'Night shift' });
    expect(host.getAttribute('aria-hidden')).toBe('true');
    fixture.componentRef.setInput('aria-label', 'Cover of Night shift');
    await fixture.whenStable();
    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-hidden')).toBeNull();
  });

  it('always draws the same for a name, and something else for another', () => {
    expect(coverGrooves('Night shift')).toEqual(coverGrooves('Night shift'));
    expect(coverGrooves('Night shift')).not.toEqual(coverGrooves('Night shifts'));
    for (const name of ['', 'ñ', '夜', '🎺 live']) {
      expect(coverGrooves(name).join()).not.toMatch(/NaN|undefined/);
    }
  });
});

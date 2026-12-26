import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LL_HUES, llHueOf } from '@litline/design/core';
import { LlTag } from './tag';

@Component({
  imports: [LlTag],
  template: `
    <ll-tag hue="red" removable (removed)="removed = removed + 1">japan</ll-tag>
    <button ll-tag hue="blue" removable [selected]="on()">photo</button>
    <button ll-tag>open</button>
  `,
})
class Host {
  readonly on = signal(false);
  removed = 0;
}

describe('LlTag', () => {
  it('sets its hue, toggles as a button and names what it removes', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const [toggle, plain] = root.querySelectorAll<HTMLElement>('button[ll-tag]');

    expect(root.querySelector('ll-tag')!.classList).toContain('ll-hue-red');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(plain.hasAttribute('aria-pressed')).toBe(false);

    fixture.componentInstance.on.set(true);
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.classList).toContain('ll-tag--selected');

    // A button never nests the remove button.
    expect(root.querySelectorAll('.ll-tag__remove').length).toBe(1);
    const remove = root.querySelector<HTMLElement>('.ll-tag__remove')!;
    const name = remove
      .getAttribute('aria-labelledby')!
      .split(' ')
      .map((id) => root.querySelector(`#${id}`)!)
      .map((el) => el.getAttribute('aria-label') ?? el.textContent)
      .join(' ');
    expect(name).toBe('Remove tag japan');
    remove.click();
    expect(fixture.componentInstance.removed).toBe(1);
  });

  it('gives the same text the same hue, never the colorless one', () => {
    const words = Array.from({ length: 300 }, (_, i) => `tag ${i}`);
    const hues = new Set(words.map(llHueOf));
    expect(words.map(llHueOf)).toEqual(words.map(llHueOf));
    expect(hues.has('gray')).toBe(false);
    expect(hues.size).toBe(LL_HUES.length - 1);
  });
});

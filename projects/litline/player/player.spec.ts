import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LL_PLAYER } from './player';

@Component({
  imports: [...LL_PLAYER],
  template: `
    <button
      ll-play-button
      [playing]="playing()"
      [waiting]="waiting()"
      (click)="presses = presses + 1"
    ></button>
    <ll-seek [value]="time()" [max]="max()" [buffer]="90" (seek)="sought.push($event)" />
  `,
})
class Host {
  readonly playing = signal(false);
  readonly waiting = signal(false);
  readonly time = signal(30);
  readonly max = signal(200);
  readonly sought: number[] = [];
  presses = 0;
}

describe('player', () => {
  async function create() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const range = element.querySelector('input')!;
    return {
      fixture,
      host: fixture.componentInstance,
      button: element.querySelector('button')!,
      range,
      times: () => [...element.querySelectorAll('.ll-seek__time')].map((e) => e.textContent),
      put: async (value: number, type: 'input' | 'change') => {
        range.value = String(value);
        range.dispatchEvent(new Event(type));
        await fixture.whenStable();
      },
    };
  }

  it('says what a press does, and can be paused while it waits', async () => {
    const { fixture, host, button } = await create();
    expect(button.getAttribute('aria-label')).toBe('Play');
    host.playing.set(true);
    host.waiting.set(true);
    await fixture.whenStable();
    expect(button.getAttribute('aria-label')).toBe('Pause');
    expect(button.classList).toContain('ll-button--loading');
    expect(button.classList).toContain('ll-button--filled');
    button.click();
    expect(host.presses).toBe(1);
  });

  it('does not move the song until the thumb is let go', async () => {
    const { fixture, host, times, put } = await create();
    expect(times()).toEqual(['0:30', '3:20']);
    await put(100, 'input');
    // The song goes on below.
    host.time.set(31);
    await fixture.whenStable();
    expect(times()[0]).toBe('1:40');
    expect(host.sought).toEqual([]);

    await put(120, 'change');
    expect(host.sought).toEqual([120]);
    // It waits there until the sound jumps, and then follows it again.
    expect(times()[0]).toBe('2:00');
    host.time.set(120.3);
    await fixture.whenStable();
    host.time.set(121);
    await fixture.whenStable();
    expect(times()[0]).toBe('2:01');
  });

  it('moves 5 seconds with the arrows, without leaving the song', async () => {
    const { fixture, host, range } = await create();
    const press = async (key: string) => {
      const event = new KeyboardEvent('keydown', { key, cancelable: true });
      range.dispatchEvent(event);
      await fixture.whenStable();
      return event.defaultPrevented;
    };
    expect(await press('ArrowRight')).toBe(true);
    await press('ArrowRight');
    host.time.set(3);
    await fixture.whenStable();
    await press('ArrowLeft');
    host.time.set(199);
    await fixture.whenStable();
    await press('ArrowUp');
    expect(host.sought).toEqual([35, 40, 0, 200]);
    expect(await press('Tab')).toBe(false);
  });

  it('cannot be moved before it knows how long the song is', async () => {
    const { fixture, host, range, times } = await create();
    host.max.set(NaN);
    await fixture.whenStable();
    expect(range.disabled).toBe(true);
    expect(times()[1]).toBe('–:––');
  });
});

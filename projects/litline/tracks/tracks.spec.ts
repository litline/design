import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LL_TRACKS, LlTrackState } from './tracks';

@Component({
  imports: [...LL_TRACKS],
  template: `
    <ol ll-track-list>
      <li
        ll-track
        number="1"
        name="Low tide"
        [duration]="187"
        [state]="state()"
        [disabled]="disabled()"
        onDevice
        (toggled)="toggles = toggles + 1"
      >
        <a llTrackLine href="#x">Marea Baja</a>
      </li>
    </ol>
  `,
})
class Host {
  readonly state = signal<LlTrackState | null>(null);
  readonly disabled = signal(false);
  toggles = 0;
}

describe('LlTrack', () => {
  it('names its button after the song and what it does', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const row: HTMLElement = fixture.nativeElement.querySelector('li');
    const button = row.querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Play Low tide');
    expect(row.querySelector('.ll-track__rest')!.textContent!.trim()).toBe('1');
    expect(row.querySelector('.ll-track__time')!.textContent).toBe('3:07');
    expect(row.querySelector('ll-glyph')!.getAttribute('aria-label')).toBe('On this device');

    fixture.componentInstance.state.set('playing');
    await fixture.whenStable();
    expect(button.getAttribute('aria-label')).toBe('Pause Low tide');
    expect(row.getAttribute('aria-current')).toBe('true');
    button.click();
    expect(fixture.componentInstance.toggles).toBe(1);

    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    button.click();
    expect(fixture.componentInstance.toggles).toBe(1);
  });
});

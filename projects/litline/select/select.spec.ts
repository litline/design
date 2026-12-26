import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LlOption } from '@litline/design/core';
import { LlSelect } from './select';

@Component({
  imports: [ReactiveFormsModule, LlSelect, LlOption],
  template: ` <ll-select aria-label="Scopes" [multiple]="multiple" [formControl]="control">
    @for (s of items; track s) {
      <ll-option [value]="s">{{ s }}</ll-option>
    }
  </ll-select>`,
})
class Host {
  items = ['openid', 'email', 'profile'];
  multiple = false;
  control = new FormControl<string | string[] | null>('email');
}

describe('LlSelect', () => {
  it('shows the initial value of options rendered with @for', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.ll-select__value').textContent.trim()).toBe(
      'email',
    );
  });

  it('supports multiple values', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.multiple = true;
    fixture.componentInstance.control.setValue(['openid', 'profile']);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.ll-select__value').textContent.trim()).toBe(
      'openid, profile',
    );
  });

  it('changes the value with arrow keys while closed', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement.querySelector('ll-select');
    host.dispatchEvent(
      new KeyboardEvent('keydown', { keyCode: 40, bubbles: true } as KeyboardEventInit),
    );
    await fixture.whenStable();
    expect(fixture.componentInstance.control.value).toBe('profile');
  });
});

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LL_TABS } from './tabs';

@Component({
  imports: [...LL_TABS],
  template: ` <ll-tab-group [(selectedIndex)]="index">
    <ll-tab label="One">First</ll-tab>
    <ll-tab label="Two" disabled>Second</ll-tab>
    <ll-tab label="Three">Third</ll-tab>
  </ll-tab-group>`,
})
class Host {
  index = 0;
}

describe('LlTabGroup', () => {
  it('selects tabs on click and skips disabled ones', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const tabs = fixture.nativeElement.querySelectorAll('[role=tab]');
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(fixture.nativeElement.querySelector('[role=tabpanel]').textContent).toContain('First');

    tabs[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.index).toBe(0);

    tabs[2].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.index).toBe(2);
    expect(fixture.nativeElement.querySelector('[role=tabpanel]').textContent).toContain('Third');
  });
});

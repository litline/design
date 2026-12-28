import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LL_BOTTOM_NAV } from './bottom-nav';

@Component({
  imports: [...LL_BOTTOM_NAV],
  template: `
    <nav ll-bottom-nav aria-label="Screens">
      <a ll-bottom-nav-item href="#home" [active]="here() === 0">Home</a>
      <button ll-bottom-nav-item [active]="here() === 1">Search</button>
    </nav>
  `,
})
class Host {
  readonly here = signal(0);
}

describe('LlBottomNav', () => {
  it('says which screen is open, and only that one', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const current = () =>
      [...fixture.nativeElement.querySelectorAll('[aria-current="page"]')].map((item) =>
        (item as HTMLElement).textContent!.trim(),
      );
    expect(current()).toEqual(['Home']);
    fixture.componentInstance.here.set(1);
    await fixture.whenStable();
    expect(current()).toEqual(['Search']);
  });
});

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LL_CHIPS, LlChipInputEvent } from './chips';

@Component({
  imports: [...LL_CHIPS],
  template: ` <ll-chip-grid #grid>
    @for (t of tags; track t) {
      <ll-chip removable (removed)="remove(t)">{{ t }}</ll-chip>
    }
    <input [llChipInputFor]="grid" (chipTokenEnd)="add($event)" />
  </ll-chip-grid>`,
})
class Host {
  tags = ['a'];
  add(event: LlChipInputEvent) {
    this.tags = [...this.tags, event.value];
    event.clear();
  }
  remove(tag: string) {
    this.tags = this.tags.filter((t) => t !== tag);
  }
}

describe('LlChips', () => {
  it('adds a chip on Enter and clears the input', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = '  b ';
    input.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 13 } as KeyboardEventInit));
    await fixture.whenStable();
    expect(fixture.componentInstance.tags).toEqual(['a', 'b']);
    expect(input.value).toBe('');
  });

  it('removes a chip from its remove button', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('.ll-chip__remove').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.tags).toEqual([]);
  });
});

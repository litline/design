import { CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LL_REORDER, LlReorderEvent } from './reorder';

@Component({
  imports: [...LL_REORDER],
  template: `
    <ol llReorder [llReorderDisabled]="disabled()" (reordered)="move($event)">
      @for (name of names(); track name) {
        <li llReorderItem><button llReorderHandle></button>{{ name }}</li>
      }
    </ol>
  `,
})
class Host {
  readonly names = signal(['a', 'b', 'c']);
  readonly disabled = signal(false);
  readonly moves: LlReorderEvent[] = [];
  move(event: LlReorderEvent) {
    this.moves.push(event);
    this.names.update((names) => {
      const next = [...names];
      moveItemInArray(next, event.from, event.to);
      return next;
    });
  }
}

describe('LlReorder', () => {
  async function create() {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const handles = () => [...fixture.nativeElement.querySelectorAll('button')] as HTMLElement[];
    return {
      fixture,
      host: fixture.componentInstance,
      handles,
      press: async (index: number, key: string) => {
        handles()[index].dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
        await fixture.whenStable();
      },
    };
  }

  it('moves a row with the arrows, and the focus goes with it', async () => {
    const { host, handles, press } = await create();
    handles()[0].focus();
    await press(0, 'ArrowDown');
    expect(host.names()).toEqual(['b', 'a', 'c']);
    expect(document.activeElement).toBe(handles()[1]);
    await press(1, 'ArrowDown');
    expect(host.names()).toEqual(['b', 'c', 'a']);
    expect(document.activeElement).toBe(handles()[2]);
    // There is nowhere else to go.
    await press(2, 'ArrowDown');
    await press(0, 'ArrowUp');
    expect(host.moves.length).toBe(2);
  });

  it('tells what was dragged, and nothing when it falls where it was', async () => {
    const { fixture, host } = await create();
    const list = fixture.debugElement.query(By.directive(CdkDropList)).injector.get(CdkDropList);
    const drop = (previousIndex: number, currentIndex: number) =>
      list.dropped.emit({ previousIndex, currentIndex } as CdkDragDrop<unknown>);
    drop(2, 0);
    drop(1, 1);
    expect(host.moves).toEqual([{ from: 2, to: 0 }]);
    expect(host.names()).toEqual(['c', 'a', 'b']);
  });

  it('stays still when disabled', async () => {
    const { fixture, host, press } = await create();
    host.disabled.set(true);
    await fixture.whenStable();
    await press(0, 'ArrowDown');
    expect(host.moves).toEqual([]);
  });
});

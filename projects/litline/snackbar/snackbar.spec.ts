import { TestBed } from '@angular/core/testing';
import { LlSnackBar, LlSnackBarConfig } from './index';

describe('LlSnackBar', () => {
  const pane = () => document.querySelector<HTMLElement>('.ll-snack-bar');
  const buttons = () => [...document.querySelectorAll<HTMLButtonElement>('.ll-snack-bar button')];
  const open = (action?: string, config?: LlSnackBarConfig) => {
    const ref = TestBed.inject(LlSnackBar).open('Moved to the trash', action, config);
    TestBed.tick();
    return ref;
  };
  const point = (type: string, clientX = 0, pointerType = 'touch') =>
    pane()!.dispatchEvent(
      new PointerEvent(type, { clientX, pointerId: 1, pointerType, bubbles: true }),
    );

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    TestBed.inject(LlSnackBar).dismiss();
    vi.useRealTimers();
  });

  it('leaves by itself, also with an action', () => {
    open();
    vi.advanceTimersByTime(5000);
    expect(pane()).toBeNull();

    open('Undo');
    vi.advanceTimersByTime(9999);
    expect(pane()).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(pane()).toBeNull();
  });

  it('always has a way out', () => {
    open(undefined, { duration: 0, dismissible: false });
    vi.advanceTimersByTime(100_000);
    expect(buttons()).toHaveLength(1);
    buttons()[0].click();
    expect(pane()).toBeNull();

    open('Undo');
    expect(buttons()).toHaveLength(2);
    open('Undo', { dismissible: false });
    expect(buttons()).toHaveLength(1);
  });

  it('waits for whoever is on it', () => {
    open('Undo');
    point('pointerenter');
    vi.advanceTimersByTime(60_000);
    expect(pane()).not.toBeNull();

    point('pointerleave');
    vi.advanceTimersByTime(10_000);
    expect(pane()).toBeNull();
  });

  it('is thrown to a side with a finger, and comes back when it is not enough', () => {
    const dismissed = vi.fn();
    open('Undo').afterDismissed().subscribe(dismissed);
    point('pointerdown', 200);
    point('pointermove', 160);
    expect(pane()!.style.translate).toBe('-40px');
    point('pointerup', 160);
    expect(pane()!.style.translate).toBe('');

    point('pointerdown', 200);
    point('pointermove', 100);
    point('pointerup', 100);
    expect(pane()).toBeNull();
    expect(dismissed).toHaveBeenCalledWith({ dismissedByAction: false });
  });

  it('lets a mouse select its text', () => {
    open();
    point('pointerdown', 200, 'mouse');
    point('pointermove', 50, 'mouse');
    expect(pane()!.style.translate).toBe('');
  });
});

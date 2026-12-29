import { OverlayRef } from '@angular/cdk/overlay';
import { LlFollowScroll } from './follow-scroll';

describe('LlFollowScroll', () => {
  const place = (element: Element, top: number, bottom: number) =>
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ top, bottom } as DOMRect);
  const render = () => {
    document.body.innerHTML = '<main><input /></main><ul></ul>';
    const [main, input, list] = ['main', 'input', 'ul'].map((name) =>
      document.querySelector<HTMLElement>(name)!,
    );
    const overlay = { updatePosition: vi.fn(), detach: vi.fn() };
    const strategy = new LlFollowScroll(() => input);
    place(main, 100, 500);
    place(input, 200, 240);
    strategy.attach(overlay as unknown as OverlayRef);
    strategy.enable();

    return { main, input, list, overlay, strategy };
  };

  it('follows the field in any container', () => {
    const { main, list, overlay, strategy } = render();
    main.dispatchEvent(new Event('scroll'));
    expect(overlay.updatePosition).toHaveBeenCalledTimes(1);
    // What does not move it
    list.dispatchEvent(new Event('scroll'));
    expect(overlay.updatePosition).toHaveBeenCalledTimes(1);

    strategy.disable();
    main.dispatchEvent(new Event('scroll'));
    expect(overlay.updatePosition).toHaveBeenCalledTimes(1);
  });

  it('detaches when the field is out of sight', () => {
    const { main, input, overlay, strategy } = render();
    place(input, 40, 80);
    main.dispatchEvent(new Event('scroll'));
    expect(overlay.detach).toHaveBeenCalledTimes(1);
    place(input, 520, 560);
    main.dispatchEvent(new Event('scroll'));
    expect(overlay.detach).toHaveBeenCalledTimes(2);
    expect(overlay.updatePosition).not.toHaveBeenCalled();
    strategy.detach();
  });

  it('knows the window', () => {
    const { overlay, input, strategy } = render();
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600);
    document.dispatchEvent(new Event('scroll'));
    expect(overlay.updatePosition).toHaveBeenCalledTimes(1);
    place(input, 700, 740);
    document.dispatchEvent(new Event('scroll'));
    expect(overlay.detach).toHaveBeenCalledTimes(1);
    strategy.detach();
  });
});

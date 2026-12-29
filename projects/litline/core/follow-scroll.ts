import { OverlayRef, ScrollStrategy } from '@angular/cdk/overlay';

/**
 * Keeps a panel next to its field while anything scrolls, and detaches it when the field goes out of sight.
 *
 * The one of the CDK only knows the window and what has `cdkScrollable`: in an application that scrolls inside of its
 * own container, the panel stayed where it was while the field moved.
 */
export class LlFollowScroll implements ScrollStrategy {
  private overlay: OverlayRef | null = null;
  private stop: (() => void) | null = null;

  constructor(private readonly origin: () => HTMLElement) {}

  attach(overlay: OverlayRef): void {
    this.overlay = overlay;
  }

  enable(): void {
    if (this.stop) return;
    const { ownerDocument } = this.origin();
    const listener = (event: Event) => this.onScroll(event.target as Node);
    const options = { capture: true, passive: true };

    // `scroll` does not bubble, but it can be seen on its way down
    ownerDocument.addEventListener('scroll', listener, options);
    this.stop = () => ownerDocument.removeEventListener('scroll', listener, options);
  }

  disable(): void {
    this.stop?.();
    this.stop = null;
  }

  detach(): void {
    this.disable();
    this.overlay = null;
  }

  private onScroll(scrolled: Node): void {
    const origin = this.origin();
    // The list of the panel, or something else that does not move the field
    if (!this.overlay || !scrolled.contains(origin)) return;

    const field = origin.getBoundingClientRect();
    const { top, bottom } =
      scrolled instanceof Element && scrolled !== scrolled.ownerDocument.documentElement
        ? scrolled.getBoundingClientRect()
        : { top: 0, bottom: origin.ownerDocument.documentElement.clientHeight };

    if (field.bottom < top || field.top > bottom) this.overlay.detach();
    else this.overlay.updatePosition();
  }
}

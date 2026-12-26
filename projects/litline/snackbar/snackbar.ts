import { LiveAnnouncer } from '@angular/cdk/a11y';
import { createGlobalPositionStrategy, createOverlayRef, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal, ComponentType } from '@angular/cdk/portal';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Injectable,
  InjectionToken,
  Injector,
  ViewEncapsulation,
} from '@angular/core';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LlColor, llColorClass, LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';
import { Observable, Subject } from 'rxjs';

export interface LlSnackBarConfig<D = unknown> {
  /** Milliseconds before it hides itself. 0 keeps it until dismissed. Default 5000 (0 with an action). */
  duration?: number;
  /** Color of the spark. Default `info`. */
  color?: LlColor;
  /** Leading icon. */
  icon?: string;
  /** Shows a close button. */
  dismissible?: boolean;
  politeness?: 'polite' | 'assertive' | 'off';
  horizontalPosition?: 'start' | 'center' | 'end';
  verticalPosition?: 'top' | 'bottom';
  panelClass?: string | string[];
  data?: D;
}

export interface LlSnackBarDismiss {
  dismissedByAction: boolean;
}

/** Data of a component opened with `openFromComponent`: `inject(LL_SNACK_BAR_DATA)`. */
export const LL_SNACK_BAR_DATA = new InjectionToken<any>('LL_SNACK_BAR_DATA');

/** App-wide defaults. */
export const LL_SNACK_BAR_DEFAULT_OPTIONS = new InjectionToken<LlSnackBarConfig>(
  'LL_SNACK_BAR_DEFAULT_OPTIONS',
);

export class LlSnackBarRef<C = unknown> {
  /** The component instance, for `openFromComponent`. */
  instance!: C;
  private readonly afterDismissedSubject = new Subject<LlSnackBarDismiss>();
  private readonly actionSubject = new Subject<void>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private dismissedByAction = false;

  constructor(
    private readonly overlayRef: OverlayRef,
    readonly config: LlSnackBarConfig,
  ) {}

  dismiss(): void {
    clearTimeout(this.timer);
    if (!this.overlayRef.hasAttached()) return;
    this.overlayRef.dispose();
    this.afterDismissedSubject.next({ dismissedByAction: this.dismissedByAction });
    this.afterDismissedSubject.complete();
    this.actionSubject.complete();
  }

  dismissWithAction(): void {
    this.dismissedByAction = true;
    this.actionSubject.next();
    this.dismiss();
  }

  afterDismissed(): Observable<LlSnackBarDismiss> {
    return this.afterDismissedSubject;
  }

  onAction(): Observable<void> {
    return this.actionSubject;
  }

  /** @internal */
  startTimer(duration: number): void {
    clearTimeout(this.timer);
    if (duration > 0) this.timer = setTimeout(() => this.dismiss(), duration);
  }
}

interface SimpleSnackBarData {
  message: string;
  action?: string;
}

@Component({
  selector: 'll-simple-snack-bar',
  imports: [LlButton, LlIconButton, LlIcon],
  template: `
    @if (ref.config.icon) {
      <ll-icon class="ll-snack-bar__icon">{{ ref.config.icon }}</ll-icon>
    } @else {
      <span class="ll-snack-bar__spark" aria-hidden="true"></span>
    }
    <span class="ll-snack-bar__message">{{ data.message }}</span>
    @if (data.action) {
      <button
        ll-button="text"
        size="sm"
        type="button"
        [color]="ref.config.color ?? 'info'"
        (click)="ref.dismissWithAction()"
      >
        {{ data.action }}
      </button>
    }
    @if (ref.config.dismissible) {
      <button
        ll-icon-button="text"
        size="sm"
        type="button"
        [attr.aria-label]="intl.dismiss"
        (click)="ref.dismiss()"
      >
        <ll-icon>close</ll-icon>
      </button>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'll-simple-snack-bar' },
})
export class LlSimpleSnackBar {
  protected readonly intl = inject(LlIntl);
  protected readonly ref = inject(LlSnackBarRef);
  protected readonly data = inject<SimpleSnackBarData>(LL_SNACK_BAR_DATA);
}

/** Global snack bar styles; loaded once by `LlSnackBar`. */
@Component({
  template: '',
  styleUrl: 'snackbar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without it Angular takes every style loader for the same component, and only loads the first
  host: { 'll-snack-bar-styles': '' },
})
export class _LlSnackBarStyles {}

/**
 * Brief status messages at the edge of the screen. One at a time; a new one replaces the old.
 *
 *   inject(LlSnackBar).open('Session revoked', 'Undo', { color: 'error' }).onAction().subscribe(undo);
 */
@Injectable({ providedIn: 'root' })
export class LlSnackBar {
  private readonly injector = inject(Injector);
  private readonly live = inject(LiveAnnouncer);
  private readonly styleLoader = inject(_CdkPrivateStyleLoader);
  private readonly defaults = inject(LL_SNACK_BAR_DEFAULT_OPTIONS, { optional: true });
  private current: LlSnackBarRef | null = null;

  open(
    message: string,
    action?: string,
    config: LlSnackBarConfig = {},
  ): LlSnackBarRef<LlSimpleSnackBar> {
    const merged = { ...this.defaults, ...config };
    const ref = this.attach(
      LlSimpleSnackBar,
      merged,
      { message, action } satisfies SimpleSnackBarData,
      !!action,
    );
    if (merged.politeness !== 'off') {
      this.live.announce(action ? `${message} ${action}` : message, merged.politeness ?? 'polite');
    }
    return ref;
  }

  openFromComponent<C, D = unknown>(
    component: ComponentType<C>,
    config: LlSnackBarConfig<D> = {},
  ): LlSnackBarRef<C> {
    return this.attach(component, { ...this.defaults, ...config }, config.data, false);
  }

  dismiss(): void {
    this.current?.dismiss();
  }

  private attach<C>(
    component: ComponentType<C>,
    config: LlSnackBarConfig,
    data: unknown,
    hasAction: boolean,
  ) {
    this.current?.dismiss();
    this.styleLoader.load(_LlSnackBarStyles);

    const horizontal = config.horizontalPosition ?? 'center';
    const vertical = config.verticalPosition ?? 'bottom';
    let position = createGlobalPositionStrategy(this.injector);
    position = vertical === 'top' ? position.top('16px') : position.bottom('16px');
    position =
      horizontal === 'center'
        ? position.centerHorizontally()
        : horizontal === 'start'
          ? position.left('16px')
          : position.right('16px');

    const overlayRef = createOverlayRef(this.injector, {
      positionStrategy: position,
      panelClass: [
        'll-snack-bar',
        llColorClass(config.color ?? 'info'),
        ...[config.panelClass ?? []].flat(),
      ],
    });
    const ref = new LlSnackBarRef<C>(overlayRef, config);
    const injector = Injector.create({
      parent: this.injector,
      providers: [
        { provide: LlSnackBarRef, useValue: ref },
        { provide: LL_SNACK_BAR_DATA, useValue: data },
      ],
    });
    // Announced through LiveAnnouncer, so the panel itself stays silent.
    ref.instance = overlayRef.attach(new ComponentPortal(component, null, injector)).instance;

    ref.startTimer(config.duration ?? (hasAction ? 0 : 5000));
    ref.afterDismissed().subscribe(() => {
      if (this.current === ref) this.current = null;
    });
    this.current = ref;
    return ref;
  }
}

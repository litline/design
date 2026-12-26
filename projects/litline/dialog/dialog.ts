import { _IdGenerator } from '@angular/cdk/a11y';
import {
  CdkDialogContainer,
  Dialog,
  DIALOG_DATA,
  DialogConfig,
  DialogRef,
} from '@angular/cdk/dialog';
import { createGlobalPositionStrategy } from '@angular/cdk/overlay';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { ComponentType } from '@angular/cdk/portal';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  Injectable,
  InjectionToken,
  Injector,
  input,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LlColor, llColorClass, LlIntl } from '@litline/design/core';
import { LlIcon } from '@litline/design/icon';
import { map, Observable } from 'rxjs';

/** Reference to an open dialog: `inject(LlDialogRef)` inside dialog content. */
export { DialogRef as LlDialogRef } from '@angular/cdk/dialog';

/** Data passed with `config.data`: `inject(LL_DIALOG_DATA)`. */
export const LL_DIALOG_DATA: InjectionToken<any> = DIALOG_DATA;

/**
 * `standard` centred card, `alert` centred confirmation (role alertdialog),
 * `drawer` full-height side panel, `sheet` bottom sheet.
 */
export type LlDialogVariant = 'standard' | 'alert' | 'drawer' | 'sheet';

export interface LlDialogConfig<D = unknown> extends Omit<
  DialogConfig<D, DialogRef<unknown, unknown>>,
  'container'
> {
  variant?: LlDialogVariant;
  /** Drawer side. */
  position?: 'start' | 'end';
}

/** App-wide defaults for every dialog. */
export const LL_DIALOG_DEFAULT_OPTIONS = new InjectionToken<LlDialogConfig>(
  'LL_DIALOG_DEFAULT_OPTIONS',
);

const WIDTHS: Record<LlDialogVariant, string> = {
  standard: '520px',
  alert: '440px',
  drawer: '420px',
  sheet: '100%',
};

/** Global styles for dialog panels; loaded once by `LlDialog`. */
@Component({
  template: '',
  styleUrl: 'dialog.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without it Angular takes every style loader for the same component, and only loads the first
  host: { 'll-dialog-styles': '' },
})
export class _LlDialogStyles {}

/**
 * Opens modal dialogs, drawers and bottom sheets, built on `@angular/cdk/dialog`.
 *
 *   const ref = inject(LlDialog).open(RenameKeyDialog, { data: { key } });
 *   ref.closed.subscribe((name) => …);
 */
@Injectable({ providedIn: 'root' })
export class LlDialog {
  private readonly dialog = inject(Dialog);
  private readonly injector = inject(Injector);
  private readonly defaults = inject(LL_DIALOG_DEFAULT_OPTIONS, { optional: true });
  private readonly styleLoader = inject(_CdkPrivateStyleLoader);

  get openDialogs(): readonly DialogRef<unknown, unknown>[] {
    return this.dialog.openDialogs;
  }

  open<R = unknown, D = unknown, C = unknown>(
    content: ComponentType<C> | TemplateRef<C>,
    config: LlDialogConfig<D> = {},
  ): DialogRef<R, C> {
    this.styleLoader.load(_LlDialogStyles);
    const merged = { ...this.defaults, ...config } as LlDialogConfig<D>;
    const variant = merged.variant ?? 'standard';
    const position = merged.position ?? 'end';
    const panelClass = [
      'll-dialog-panel',
      `ll-dialog-panel--${variant}`,
      ...(variant === 'drawer' ? [`ll-dialog-panel--${position}`] : []),
      ...[merged.panelClass ?? []].flat(),
    ];

    let positionStrategy = merged.positionStrategy;
    if (!positionStrategy && variant === 'drawer') {
      const strategy = createGlobalPositionStrategy(this.injector).top('0');
      positionStrategy = position === 'end' ? strategy.right('0') : strategy.left('0');
    } else if (!positionStrategy && variant === 'sheet') {
      positionStrategy = createGlobalPositionStrategy(this.injector)
        .bottom('0')
        .centerHorizontally();
    }

    return this.dialog.open<R, D, C>(content, {
      ...merged,
      role: merged.role ?? (variant === 'alert' ? 'alertdialog' : 'dialog'),
      width: merged.width ?? WIDTHS[variant],
      maxWidth: merged.maxWidth ?? (variant === 'sheet' ? '640px' : 'calc(100vw - 32px)'),
      height: merged.height ?? (variant === 'drawer' ? '100%' : undefined),
      maxHeight: merged.maxHeight ?? (variant === 'drawer' ? '100%' : 'calc(100vh - 32px)'),
      autoFocus: merged.autoFocus ?? (variant === 'alert' ? 'first-tabbable' : 'first-heading'),
      backdropClass: merged.backdropClass ?? 'll-overlay-scrim',
      panelClass,
      positionStrategy,
    } as DialogConfig<D, DialogRef<R, C>>);
  }

  /**
   * Opens a ready-made confirmation. Emits true when confirmed, false otherwise.
   *
   *   dialog.confirm({ label: 'Sign out everywhere', title: 'Revoke Tokyo session?',
   *                    message: 'It ends immediately.', confirmText: 'Revoke session', color: 'error' })
   */
  confirm(options: LlConfirmOptions): Observable<boolean> {
    return this.open<boolean, LlConfirmOptions>(LlConfirmDialog, {
      variant: 'alert',
      data: options,
      disableClose: options.disableClose,
    }).closed.pipe(map((result) => result === true));
  }

  closeAll(): void {
    this.dialog.closeAll();
  }
}

/**
 * First line of a dialog: a label and a close button. With a color, a line of that color runs along the top.
 *
 *   <ll-dialog-header color="error">Sign out everywhere</ll-dialog-header>
 */
@Component({
  selector: 'll-dialog-header',
  imports: [LlIconButton, LlIcon],
  template: `
    <span class="ll-dialog__label"><ng-content /></span>
    @if (closable()) {
      <button
        ll-icon-button="text"
        size="sm"
        type="button"
        class="ll-dialog__close"
        [attr.aria-label]="intl.close"
        (click)="ref?.close()"
      >
        <ll-icon>close</ll-icon>
      </button>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class LlDialogHeader {
  protected readonly intl = inject(LlIntl);
  protected readonly ref = inject(DialogRef, { optional: true });
  readonly color = input<LlColor | null>(null);
  readonly closable = input(true, { transform: booleanAttribute });
  protected readonly classes = computed(
    () =>
      `ll-dialog__header ${this.color() ? 'll-dialog__header--colored ' + llColorClass(this.color()) : ''}`,
  );
}

/** Dialog heading; labels the dialog for screen readers. */
@Directive({
  selector: '[llDialogTitle]',
  exportAs: 'llDialogTitle',
  host: { class: 'll-dialog__title', '[id]': 'id()' },
})
export class LlDialogTitle implements OnInit, OnDestroy {
  readonly id = input(inject(_IdGenerator).getId('ll-dialog-title-'));
  private readonly ref = inject(DialogRef, { optional: true });

  ngOnInit(): void {
    // Deferred, so the change does not land in the middle of a check. The container marks itself dirty.
    queueMicrotask(() => this.container?._addAriaLabelledBy(this.id()));
  }

  ngOnDestroy(): void {
    this.container?._removeAriaLabelledBy(this.id());
  }

  private get container(): CdkDialogContainer | undefined {
    return this.ref?.containerInstance as CdkDialogContainer | undefined;
  }
}

/** Scrollable body of a dialog. */
@Directive({
  selector: '[llDialogContent], ll-dialog-content',
  host: { class: 'll-dialog__content' },
})
export class LlDialogContent {}

/** Footer with the dialog buttons. */
@Directive({
  selector: '[llDialogActions], ll-dialog-actions',
  host: {
    class: 'll-dialog__actions',
    '[class.ll-dialog__actions--start]': 'align() === "start"',
    '[class.ll-dialog__actions--center]': 'align() === "center"',
  },
})
export class LlDialogActions {
  readonly align = input<'start' | 'center' | 'end'>('end');
}

/** Closes the dialog with an optional result: `<button ll-button [llDialogClose]="true">`. */
@Directive({
  selector: '[llDialogClose]',
  exportAs: 'llDialogClose',
  host: { '(click)': 'close()', '[attr.type]': 'type()' },
})
export class LlDialogClose {
  private readonly ref = inject(DialogRef, { optional: true });
  readonly result = input<unknown>(undefined, { alias: 'llDialogClose' });
  readonly type = input<'submit' | 'button' | 'reset'>('button');

  protected close(): void {
    this.ref?.close(this.result());
  }
}

export interface LlConfirmOptions {
  title: string;
  message?: string;
  /** Label in the header. */
  label?: string;
  confirmText?: string;
  cancelText?: string;
  /** Header and confirm button color. Default `error`. */
  color?: LlColor;
  disableClose?: boolean;
}

@Component({
  selector: 'll-confirm-dialog',
  imports: [
    LlDialogHeader,
    LlDialogTitle,
    LlDialogContent,
    LlDialogActions,
    LlDialogClose,
    LlButton,
  ],
  template: `
    @if (data.label) {
      <ll-dialog-header [color]="color">{{ data.label }}</ll-dialog-header>
    }
    <div llDialogContent>
      <h2 llDialogTitle>{{ data.title }}</h2>
      @if (data.message) {
        <p class="ll-dialog__message">{{ data.message }}</p>
      }
    </div>
    <div llDialogActions>
      <button ll-button="outlined" [llDialogClose]="false">
        {{ data.cancelText ?? 'Cancel' }}
      </button>
      <button ll-button="filled" [color]="color" [llDialogClose]="true">
        {{ data.confirmText ?? 'Confirm' }}
      </button>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LlConfirmDialog {
  protected readonly data = inject<LlConfirmOptions>(DIALOG_DATA);
  protected readonly color = this.data.color ?? 'error';
}

export const LL_DIALOG = [
  LlDialogHeader,
  LlDialogTitle,
  LlDialogContent,
  LlDialogActions,
  LlDialogClose,
] as const;

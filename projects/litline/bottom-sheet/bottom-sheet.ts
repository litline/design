import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ComponentType } from '@angular/cdk/portal';
import { inject, Injectable, InjectionToken, TemplateRef } from '@angular/core';
import { LlDialog, LlDialogConfig } from '@litline/design/dialog';

/** Reference to an open bottom sheet: `inject(LlBottomSheetRef)`. */
export { DialogRef as LlBottomSheetRef } from '@angular/cdk/dialog';

/** Data passed with `config.data`: `inject(LL_BOTTOM_SHEET_DATA)`. */
export const LL_BOTTOM_SHEET_DATA: InjectionToken<any> = DIALOG_DATA;

export type LlBottomSheetConfig<D = unknown> = Omit<LlDialogConfig<D>, 'variant' | 'position'>;

/**
 * Panel that slides up from the bottom edge, for short action lists on small screens.
 * Use the dialog parts (`ll-dialog-header`, `llDialogContent`…) inside it.
 */
@Injectable({ providedIn: 'root' })
export class LlBottomSheet {
  private readonly dialog = inject(LlDialog);

  open<R = unknown, D = unknown, C = unknown>(
    content: ComponentType<C> | TemplateRef<C>,
    config: LlBottomSheetConfig<D> = {},
  ): DialogRef<R, C> {
    return this.dialog.open<R, D, C>(content, { ...config, variant: 'sheet' });
  }
}

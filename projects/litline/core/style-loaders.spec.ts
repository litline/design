import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { TestBed } from '@angular/core/testing';
import { LlBadgeStyles } from '@litline/design/badge';
import { _LlButtonStyles } from '@litline/design/button';
import { _LlDialogStyles } from '@litline/design/dialog';
import { _LlDropTargetStyles } from '@litline/design/dropzone';
import { _LlSnackBarStyles } from '@litline/design/snackbar';

describe('Style loaders', () => {
  it('load the styles of every one, also when others were loaded before', () => {
    const loader = TestBed.inject(_CdkPrivateStyleLoader);
    [
      _LlButtonStyles,
      _LlDropTargetStyles,
      LlBadgeStyles,
      _LlSnackBarStyles,
      _LlDialogStyles,
    ].forEach((styles) => loader.load(styles));
    const css = [...document.querySelectorAll('style')].map((style) => style.textContent).join('');

    for (const name of [
      '.ll-button',
      '.ll-drop-target',
      '.ll-badge',
      '.ll-snack-bar',
      '.ll-dialog-panel',
    ]) {
      expect(css).toContain(name);
    }
  });
});

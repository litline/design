import { Component, inject, signal } from '@angular/core';
import { LlBottomSheet } from '@litline/design/bottom-sheet';
import { LlButton } from '@litline/design/button';
import { LL_DIALOG, LL_DIALOG_DATA, LlDialog, LlDialogRef } from '@litline/design/dialog';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlIcon } from '@litline/design/icon';
import { LlInput } from '@litline/design/input';
import { LL_LIST } from '@litline/design/list';
import preview from '../.storybook/preview';

@Component({
  selector: 'll-rename-key-dialog',
  imports: [...LL_DIALOG, ...LL_FORM_FIELD_DIRECTIVES, LlInput, LlButton],
  template: `
    <ll-dialog-header>Rename</ll-dialog-header>
    <div llDialogContent>
      <h2 llDialogTitle>Rename passkey</h2>
      <ll-form-field>
        <ll-label>Key name</ll-label>
        <input llInput #name [value]="data.name" />
      </ll-form-field>
    </div>
    <div llDialogActions>
      <button ll-button llDialogClose>Cancel</button>
      <button ll-button="filled" (click)="ref.close(name.value)">Save</button>
    </div>
  `,
})
class RenameKeyDialog {
  readonly data = inject<{ name: string }>(LL_DIALOG_DATA);
  readonly ref = inject<LlDialogRef<string>>(LlDialogRef);
}

@Component({
  selector: 'll-session-drawer',
  imports: [...LL_DIALOG, ...LL_LIST, LlButton, LlIcon],
  template: `
    <ll-dialog-header>Details</ll-dialog-header>
    <div llDialogContent>
      <h2 llDialogTitle>ses_3a71b92f</h2>
      <ll-list dense>
        <ll-list-item
          ><span llListItemOverline>Device</span
          ><span llListItemTitle>iOS 18.1 · Safari</span></ll-list-item
        >
        <ll-list-item
          ><span llListItemOverline>Location</span
          ><span llListItemTitle>Osaka, JP</span></ll-list-item
        >
        <ll-list-item
          ><span llListItemOverline>Issued</span
          ><span llListItemTitle>2026-12-18 09:42</span></ll-list-item
        >
        <ll-list-item
          ><span llListItemOverline>Factors</span
          ><span llListItemTitle>password · totp</span></ll-list-item
        >
      </ll-list>
    </div>
    <div llDialogActions>
      <button ll-button llDialogClose>Close</button>
      <button ll-button="tonal" color="error"><ll-icon>logout</ll-icon> Revoke</button>
    </div>
  `,
})
class SessionDrawer {}

@Component({
  selector: 'll-share-sheet',
  imports: [...LL_DIALOG, ...LL_LIST, LlIcon],
  template: `
    <ll-dialog-header>Share</ll-dialog-header>
    <ll-nav-list>
      <button ll-list-item llDialogClose>
        <ll-icon llListItemIcon>download</ll-icon><span llListItemTitle>Download as .txt</span>
      </button>
      <button ll-list-item llDialogClose>
        <ll-icon llListItemIcon>print</ll-icon><span llListItemTitle>Print</span>
      </button>
      <button ll-list-item llDialogClose>
        <ll-icon llListItemIcon>content_copy</ll-icon><span llListItemTitle>Copy to clipboard</span>
      </button>
    </ll-nav-list>
  `,
})
class ShareSheet {}

@Component({
  selector: 'll-dialog-demo',
  imports: [LlButton, LlIcon],
  template: `
    <div class="ll-story-stack">
      <div class="ll-story-row">
        <button ll-button (click)="rename()">Standard dialog</button>
        <button ll-button="tonal" color="error" (click)="revoke()">Confirm (alert)</button>
        <button ll-button (click)="drawer()"><ll-icon>right_panel_open</ll-icon> Drawer</button>
        <button ll-button (click)="sheet()">Bottom sheet</button>
      </div>
      <span class="ll-code-sm">result: {{ result() }}</span>
    </div>
  `,
})
class DialogDemo {
  private readonly dialog = inject(LlDialog);
  private readonly bottomSheet = inject(LlBottomSheet);
  readonly result = signal('—');

  rename(): void {
    this.dialog
      .open<string>(RenameKeyDialog, { data: { name: 'YubiKey 5C NFC' } })
      .closed.subscribe((name) => this.result.set(name ?? 'cancelled'));
  }

  revoke(): void {
    this.dialog
      .confirm({
        label: 'Close session',
        title: 'Close the session in Tokyo?',
        message: 'Session ses_9f42a81c will be terminated immediately.',
        cancelText: 'Keep active',
        confirmText: 'Revoke session',
      })
      .subscribe((ok) => this.result.set(ok ? 'revoked' : 'kept'));
  }

  drawer(): void {
    this.dialog.open(SessionDrawer, { variant: 'drawer' });
  }

  sheet(): void {
    this.bottomSheet.open(ShareSheet, { ariaLabel: 'Share' });
  }
}

const meta = preview.meta({
  title: 'Components/Dialog',
  parameters: {
    docs: {
      description: {
        component:
          'Cartridge modals on `@angular/cdk/dialog`. `LlDialog.open(component, { variant, data })` with ' +
          '`standard`, `alert`, `drawer` and `sheet` variants; `confirm()` for quick confirmations. ' +
          'Parts: `ll-dialog-header`, `[llDialogTitle]`, `[llDialogContent]`, `[llDialogActions]`, ' +
          '`[llDialogClose]`. Import from `@litline/design/dialog` (and `@litline/design/bottom-sheet`).',
      },
    },
  },
});

export const Variants = meta.story({
  render: () => ({ moduleMetadata: { imports: [DialogDemo] }, template: '<ll-dialog-demo />' }),
});

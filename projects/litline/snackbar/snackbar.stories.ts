import { Component, inject } from '@angular/core';
import { LlButton } from '@litline/design/button';
import { LlSnackBar } from '@litline/design/snackbar';
import preview from '../.storybook/preview';

@Component({
  selector: 'll-snack-bar-demo',
  imports: [LlButton],
  template: `
    <div class="ll-story-row">
      <button ll-button (click)="saved()">Saved</button>
      <button ll-button="tonal" color="error" (click)="revoked()">Revoke with undo</button>
      <button ll-button (click)="sticky()">Sticky, top end</button>
    </div>
  `,
})
class SnackBarDemo {
  private readonly snackBar = inject(LlSnackBar);

  saved(): void {
    this.snackBar.open('Profile traits saved', undefined, { color: 'app', icon: 'check_circle' });
  }

  revoked(): void {
    const ref = this.snackBar.open('Session ses_3a71b92f revoked', 'Undo', {
      color: 'error',
      duration: 6000,
    });
    ref
      .onAction()
      .subscribe(() => this.snackBar.open('Session restored', undefined, { color: 'app' }));
  }

  sticky(): void {
    this.snackBar.open('New sign-in from Osaka, JP', undefined, {
      duration: 0,
      dismissible: true,
      color: 'warning',
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }
}

const meta = preview.meta({
  title: 'Components/Snack bar',
  parameters: {
    docs: {
      description: {
        component:
          'Brief messages at the edge of the screen, announced to screen readers. ' +
          '`inject(LlSnackBar).open(message, action?, config?)`. Import from `@litline/design/snackbar`.',
      },
    },
  },
});

export const Messages = meta.story({
  render: () => ({
    moduleMetadata: { imports: [SnackBarDemo] },
    template: '<ll-snack-bar-demo />',
  }),
});

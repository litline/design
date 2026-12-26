import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LlAlert } from '@litline/design/alert';
import { LlBadge } from '@litline/design/badge';
import { LlButton, LlIconButton } from '@litline/design/button';
import { LlCheckbox } from '@litline/design/checkbox';
import { LlCopyButton } from '@litline/design/clipboard';
import { LlDivider } from '@litline/design/divider';
import { LL_FORM_FIELD_DIRECTIVES } from '@litline/design/form-field';
import { LlIcon } from '@litline/design/icon';
import { LlInput, LlPasswordToggle } from '@litline/design/input';
import { LL_LIST } from '@litline/design/list';
import { LlLogo } from '@litline/design/logo';
import { LlMeter } from '@litline/design/meter';
import { LlOtpInput } from '@litline/design/otp-input';
import { LlSlideToggle } from '@litline/design/slide-toggle';
import { LL_TABLE } from '@litline/design/table';
import { LL_TABS } from '@litline/design/tabs';
import { LL_TOOLBAR } from '@litline/design/toolbar';
import { LL_VIEWER } from '@litline/design/viewer';
import preview from '../.storybook/preview';

/** Screens of someone who signs in: the logo on the left, what there is to do on the right. */
@Component({
  selector: 'bia-gate',
  imports: [LlLogo],
  template: `
    <div class="bia-gate ll-app-bia">
      <div class="bia-gate__brand"><ll-logo app="bia" size="132" /></div>
      <main class="bia-gate__main"><ng-content /></main>
    </div>
  `,
  styleUrl: './bia.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Gate {}

@Component({
  selector: 'bia-sign-in',
  imports: [
    Gate,
    LlAlert,
    LlButton,
    LlCheckbox,
    LlDivider,
    LlIcon,
    LlInput,
    LlPasswordToggle,
    ...LL_FORM_FIELD_DIRECTIVES,
  ],
  template: `
    <bia-gate>
      <h1 class="ll-headline-lg">Sign in to Vitral</h1>
      <ll-alert color="error" heading="Wrong password"
        >Check it and try again, or reset it.</ll-alert
      >
      <form (submit)="$event.preventDefault(); enter()">
        <ll-form-field>
          <ll-label>Email</ll-label>
          <input llInput type="email" value="marta@example.com" autocomplete="username" />
        </ll-form-field>
        <ll-form-field>
          <ll-label>Password</ll-label>
          <a llLabelAside href="#">Reset it</a>
          <input
            llInput
            type="password"
            value="one-lit-line"
            autocomplete="current-password"
            #pass
          />
          <button llPasswordToggle llFieldAction [for]="pass"></button>
        </ll-form-field>
        <ll-checkbox [checked]="true">Stay signed in on this device</ll-checkbox>
        <button ll-button="filled" size="lg" block type="submit" [loading]="busy()">Sign in</button>
      </form>
      <ll-divider />
      <button ll-button size="lg" block><ll-icon>passkey</ll-icon> Use a passkey</button>
      <p class="ll-body-sm bia-soft">New here? <a href="#">Create an account</a></p>
    </bia-gate>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SignIn {
  protected readonly busy = signal(false);
  protected enter() {
    this.busy.set(true);
    setTimeout(() => this.busy.set(false), 3000);
  }
}

@Component({
  selector: 'bia-code',
  imports: [Gate, LlButton, LlOtpInput, ReactiveFormsModule, ...LL_FORM_FIELD_DIRECTIVES],
  template: `
    <bia-gate>
      <h1 class="ll-headline-lg">Write the code</h1>
      <p class="ll-body-md bia-soft">
        We sent it to marta&#64;example.com. It works for 15 minutes.
      </p>
      <form (submit)="$event.preventDefault()">
        <ll-form-field>
          <ll-label>Six digits</ll-label>
          <ll-otp-input [formControl]="code" />
        </ll-form-field>
        <button ll-button="filled" size="lg" block>Continue</button>
      </form>
      <p class="ll-body-sm bia-soft">Nothing yet? <a href="#">Send it again</a></p>
    </bia-gate>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Code {
  protected readonly code = new FormControl('4829');
}

@Component({
  selector: 'bia-account',
  imports: [
    LlBadge,
    LlButton,
    LlIconButton,
    LlCopyButton,
    LlIcon,
    LlInput,
    LlLogo,
    LlMeter,
    LlPasswordToggle,
    LlSlideToggle,
    ...LL_FORM_FIELD_DIRECTIVES,
    ...LL_LIST,
    ...LL_TABLE,
    ...LL_TABS,
    ...LL_TOOLBAR,
    ...LL_VIEWER,
  ],
  template: `
    <div class="bia-account ll-app-bia">
      <ll-toolbar maxWidth="1080px">
        <span llToolbarBrand><ll-logo app="bia" size="30" aria-label="" /> Bia</span>
        <span llToolbarSpacer></span>
        <span class="ll-caption">marta&#64;example.com</span>
        <button ll-icon-button="text" aria-label="Sign out"><ll-icon>logout</ll-icon></button>
      </ll-toolbar>
      <main>
        <h1 class="ll-headline-lg">Your account</h1>
        <ll-tab-group aria-label="Sections">
          <ll-tab label="Security">
            <div class="bia-account__grid">
              <div class="bia-account__side">
                <ll-viewer>
                  <ll-viewer-row label="Protection" color="success">High</ll-viewer-row>
                  <ll-viewer-row label="Last access">12 min ago</ll-viewer-row>
                  <ll-viewer-row label="Recovery codes" color="warning">2 left</ll-viewer-row>
                </ll-viewer>
                <ll-slide-toggle [checked]="true">Ask for a second step</ll-slide-toggle>
                <ll-slide-toggle>Email me about new devices</ll-slide-toggle>
              </div>
              <div class="bia-account__main">
                <section>
                  <h2 class="ll-title-md">Passkeys</h2>
                  <ll-list>
                    @for (key of keys; track key.name) {
                      <ll-list-item>
                        <ll-icon llListItemIcon>{{ key.icon }}</ll-icon>
                        <span llListItemTitle>{{ key.name }}</span>
                        <span llListItemLine>{{ key.added }}</span>
                        <button
                          ll-icon-button="text"
                          size="sm"
                          llListItemMeta
                          [attr.aria-label]="'Remove ' + key.name"
                        >
                          <ll-icon>close</ll-icon>
                        </button>
                      </ll-list-item>
                    }
                  </ll-list>
                  <button ll-button><ll-icon>add</ll-icon> Add a passkey</button>
                </section>
                <section>
                  <h2 class="ll-title-md">New password</h2>
                  <ll-form-field>
                    <ll-label>Password</ll-label>
                    <input
                      llInput
                      type="password"
                      [value]="pass()"
                      (input)="pass.set($any($event.target).value)"
                      #p
                    />
                    <button llPasswordToggle llFieldAction [for]="p"></button>
                    <button llFieldAction appearance="text" [llCopyButton]="pass()"></button>
                  </ll-form-field>
                  <ll-meter
                    label="Strength"
                    [valueText]="strength().text"
                    [color]="strength().color"
                    [segments]="4"
                    [value]="strength().level"
                  />
                  <button ll-button="filled">Save</button>
                </section>
                <section>
                  <h2 class="ll-title-md">Open sessions</h2>
                  <div class="ll-table-container">
                    <table ll-table [dataSource]="sessions">
                      <ng-container llColumnDef="device">
                        <th ll-header-cell *llHeaderCellDef>Device</th>
                        <td ll-cell *llCellDef="let s">{{ s.device }}</td>
                      </ng-container>
                      <ng-container llColumnDef="place">
                        <th ll-header-cell *llHeaderCellDef>Place</th>
                        <td ll-cell *llCellDef="let s" class="ll-cell--muted">{{ s.place }}</td>
                      </ng-container>
                      <ng-container llColumnDef="state">
                        <th ll-header-cell *llHeaderCellDef>State</th>
                        <td ll-cell *llCellDef="let s">
                          <ll-badge [color]="s.color">{{ s.state }}</ll-badge>
                        </td>
                      </ng-container>
                      <tr ll-header-row *llHeaderRowDef="columns"></tr>
                      <tr ll-row *llRowDef="let row; columns: columns"></tr>
                    </table>
                  </div>
                  <button ll-button="tonal" color="error">Close the others</button>
                </section>
              </div>
            </div>
          </ll-tab>
          <ll-tab label="Profile" /><ll-tab label="Apps" />
        </ll-tab-group>
      </main>
    </div>
  `,
  styleUrl: './bia.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Account {
  protected readonly keys = [
    { name: 'Phone', icon: 'smartphone', added: 'Added in March' },
    { name: 'Laptop', icon: 'laptop_mac', added: 'Added in January' },
  ];
  protected readonly columns = ['device', 'place', 'state'];
  protected readonly sessions = [
    { device: 'Firefox on Linux', place: 'Seville', state: 'This one', color: 'success' as const },
    { device: 'Vitral on Android', place: 'Seville', state: 'Active', color: 'app' as const },
    { device: 'Safari on Mac', place: 'Lisbon', state: 'Ends today', color: 'warning' as const },
  ];
  protected readonly pass = signal('One-Lit-Line');
  protected readonly strength = computed(() => {
    const p = this.pass();
    const rules = [
      p.length >= 12,
      /[a-z]/.test(p) && /[A-Z]/.test(p),
      /\d/.test(p),
      /[^\w]/.test(p),
    ];
    const level = rules.filter(Boolean).length;
    const color = level < 2 ? 'error' : level === 2 ? 'warning' : 'success';
    return { level, color, text: ['Empty', 'Weak', 'Fair', 'Good', 'Strong'][level] } as const;
  });
}

const meta = preview.meta({
  title: 'Pages/Bia',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
});

export const SignInPage = meta.story({
  name: 'Sign in',
  render: () => ({ moduleMetadata: { imports: [SignIn] }, template: '<bia-sign-in />' }),
});
export const CodePage = meta.story({
  name: 'Code',
  render: () => ({ moduleMetadata: { imports: [Code] }, template: '<bia-code />' }),
});
export const AccountPage = meta.story({
  name: 'Account',
  render: () => ({ moduleMetadata: { imports: [Account] }, template: '<bia-account />' }),
});

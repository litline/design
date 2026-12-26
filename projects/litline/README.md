# Litline

Angular components on top of `@angular/cdk` for the Litline apps: Bia, Vitral, Block IO and the ones
to come.

The case has no color, it is light by day and black by night. Color is a signal: each app has one
lit color, and a lit line always says something.

## Install

```bash
npm install @litline/design @angular/cdk
```

```json
"styles": [
  "node_modules/@litline/design/theme.css",
  "node_modules/@litline/design/fonts/fonts.css",
  "src/styles.scss"
]
```

With Sass, `@use '@litline/design' as ll;` and `@include ll.theme();` replace `theme.css`, and give you
the mixins too.

## Use

```ts
import { provideLlTheme } from '@litline/design/core';

bootstrapApplication(App, { providers: [provideLlTheme({ app: 'vitral' })] });
```

Every component has its own entry point:

```ts
import { LlButton } from '@litline/design/button';
import { LL_VIEWER } from '@litline/design/viewer';
```

```html
<button ll-button="filled" [loading]="saving()">Save</button>

<ll-viewer>
  <ll-viewer-row label="holiday.mov" color="app">66 %</ll-viewer-row>
</ll-viewer>

<!-- Waits as Litline and turns into Vitral when it is ready -->
<ll-logo app="vitral" size="140" [loading]="!ready()" />
```

## Entry points

| Group | Entry points |
| --- | --- |
| Brand | `logo` |
| Foundations | `core` (theme, intl, option, date adapter), `icon`, `divider` |
| Actions | `button`, `clipboard`, `badge` |
| Forms | `form-field`, `input`, `select`, `autocomplete`, `chips`, `checkbox`, `radio`, `slide-toggle`, `button-toggle`, `slider`, `datepicker`, `otp-input` |
| Layout and navigation | `card`, `toolbar`, `tabs`, `menu`, `sidenav`, `stepper`, `paginator`, `list`, `expansion`, `tree` |
| Files and data | `viewer`, `tag`, `folder`, `parts`, `dropzone`, `table`, `sort` |
| Feedback and overlays | `alert`, `progress-bar`, `progress-spinner`, `meter`, `dialog`, `bottom-sheet`, `snackbar`, `tooltip` |

A new app can bring its own drawing to `ll-logo`: pass an `LlAppLogo` to `app`.

The Storybook has the rules, every component, and what changes when you come from shell-84 or
lucernario.

## Licenses

MIT. The fonts keep their own licenses, in `fonts/LICENSES.txt`.

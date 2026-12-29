# Litline

<p align="center">
  <a href="https://litline.github.io/design/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/litline/design/main/assets/readme/hero-dark.svg">
      <img alt="Litline: Angular components drawn with fine lines. The logo turns into Bia, Vitral and Block IO, and only the line of that app stays lit" src="https://raw.githubusercontent.com/litline/design/main/assets/readme/hero-light.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@litline/design"><img alt="npm version" src="https://img.shields.io/npm/v/@litline/design?style=flat-square&labelColor=161717&color=12a066"></a>
  <a href="https://github.com/litline/design/actions/workflows/main.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/litline/design/main.yml?branch=main&style=flat-square&labelColor=161717"></a>
  <img alt="Angular 22 or later" src="https://img.shields.io/badge/angular-22%2B-d94c97?style=flat-square&labelColor=161717">
  <a href="https://github.com/litline/design/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-e8641b?style=flat-square&labelColor=161717"></a>
</p>

<p align="center">
  <a href="https://litline.dev/en/"><b>Website</b></a> ·
  <a href="https://litline.github.io/design/"><b>Showcase</b></a> ·
  <a href="https://litline.github.io/design/?path=/story/gallery--components"><b>Components</b></a> ·
  <a href="https://litline.github.io/design/?path=/docs/foundations-rules--docs"><b>Rules</b></a> ·
  <a href="https://www.npmjs.com/package/@litline/design"><b>npm</b></a>
</p>

Angular components on top of `@angular/cdk` for the [Litline](https://litline.dev/en/) apps: [Bia](https://litline.dev/en/bia/),
[Vitral](https://litline.dev/en/vitral/), [Block IO](https://litline.dev/en/block-io/), [Surco](https://litline.dev/en/surco/) and the ones to come.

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

### Only the icons you use

The icon font has more than 4,000 icons and weighs 1.5 MB. To ship only yours, around 40 kB:

```bash
npx litline-icons
```

It looks for them in `src`, adds the ones of the components, and writes `icons.css` and `icons.woff2` in `src/icons`.
Commit both, and change `fonts.css` for the letters and your icons:

```json
"styles": [
  "node_modules/@litline/design/theme.css",
  "node_modules/@litline/design/fonts/text.css",
  "src/icons/icons.css",
  "src/styles.scss"
]
```

Any text between quotes that is the name of an icon counts, so it does not matter where the name comes from. Only a
name put together from pieces is not found: write it whole. Run it again when you use a new icon, or when you update
this package. `npx litline-icons --check` fails if one is missing: put it in your tests. Google Fonts cuts the font, so
the first command needs network; the check does not.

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
| Layout and navigation | `card`, `toolbar`, `tabs`, `menu`, `sidenav`, `stepper`, `paginator`, `list`, `expansion`, `tree`, `shelf`, `swipe`, `bottom-nav`, `reorder` |
| Music | `cover`, `groove`, `player`, `tracks`, `glyph` |
| Files and data | `viewer`, `tag`, `folder`, `parts`, `dropzone`, `table`, `sort` |
| Feedback and overlays | `alert`, `progress-bar`, `progress-spinner`, `meter`, `dialog`, `bottom-sheet`, `snackbar`, `tooltip` |

A new app can bring its own drawing to `ll-logo`: pass an `LlAppLogo` to `app`. If it is built on another
one, say which in `on`, and with `through` the logo draws both.

The Storybook has the rules, every component, and what changes when you come from shell-84 or
lucernario.

## Licenses

MIT. The fonts keep their own licenses, in `fonts/LICENSES.txt`.

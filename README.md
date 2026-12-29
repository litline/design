# Litline

<p align="center">
  <a href="https://litline.github.io/design/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/hero-dark.svg">
      <img alt="Litline: Angular components drawn with fine lines. The logo turns into Bia, Vitral and Block IO, and only the line of that app stays lit" src="assets/readme/hero-light.svg" width="100%">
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

**Litline** is the Angular component library of the [Litline](https://litline.dev/en/) apps: [Bia](https://litline.dev/en/bia/),
[Vitral](https://litline.dev/en/vitral/), [Block IO](https://litline.dev/en/block-io/), [Surco](https://litline.dev/en/surco/) and the ones to come.
Fine lines on a case with no color, light by day and black by night. Color is a signal, so a lit line
always says something.

It is built on `@angular/cdk`. If you know Angular Material you already know the API: `mat-select` is
`ll-select`, `MatDialog` is `LlDialog`.

<p align="center">
  <a href="https://litline.github.io/design/?path=/story/pages-vitral--home">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/vitral-dark.png">
      <img alt="Vitral, a file manager built with Litline: tags to filter, folders drawn with their rule, a transfer in parts and a form" src="assets/readme/vitral-light.png" width="100%">
    </picture>
  </a>
</p>

## Four things draw everything

Each one means something, so a new piece only has to choose.

<p align="center">
  <a href="https://litline.github.io/design/?path=/docs/foundations-rules--docs">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/elements-dark.svg">
      <img alt="Line: active, or moving. Spark: the state of a small thing. Ink: chosen, or the main action. Glass: live data" src="assets/readme/elements-light.svg" width="100%">
    </picture>
  </a>
</p>

## One app, one lit color

| <picture><source media="(prefers-color-scheme: dark)" srcset="assets/litline-dark.svg"><img alt="Litline" src="assets/litline-light.svg" width="72" height="72"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="assets/bia-dark.svg"><img alt="Bia" src="assets/bia-light.svg" width="72" height="72"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="assets/vitral-dark.svg"><img alt="Vitral" src="assets/vitral-light.svg" width="72" height="72"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="assets/block-io-dark.svg"><img alt="Block IO" src="assets/block-io-light.svg" width="72" height="72"></picture> | <picture><source media="(prefers-color-scheme: dark)" srcset="assets/surco-dark.svg"><img alt="Surco" src="assets/surco-light.svg" width="72" height="72"></picture> |
| :---: | :---: | :---: | :---: | :---: |
| **[Litline](https://litline.dev/en/)** | **[Bia](https://litline.dev/en/bia/)** | **[Vitral](https://litline.dev/en/vitral/)** | **[Block IO](https://litline.dev/en/block-io/)** | **[Surco](https://litline.dev/en/surco/)** |
| all six | green | blue | orange | blue, on top of Vitral |

Say which app it is, and its lines, sparks and selections take its color:

```ts
import { provideLlTheme } from '@litline/design/core';

bootstrapApplication(App, { providers: [provideLlTheme({ app: 'bia' })] });
```

<p align="center">
  <a href="https://litline.github.io/design/?path=/story/pages-bia--account-page">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/bia-dark.png">
      <img alt="Bia, the account app, with the same components lit in green" src="assets/readme/bia-light.png" width="100%">
    </picture>
  </a>
</p>

The logo knows the way from one to another. It waits as Litline, and when the app is ready its light
escapes as a line and draws the new logo:

```html
<ll-logo app="vitral" size="140" [loading]="!ready()" />
```

An app can be built on another one. Then it keeps the color of that one, and `through` tells it with the
light: it draws the first one, lets go of it and draws the second.

```html
<ll-logo app="surco" through size="140" [loading]="!ready()" />
```

## Folders you can read

A folder here is a rule over tags, and it is drawn with that rule: one line per condition, split when
any of its colors will do, and dotted for what is left out.

<p align="center">
  <a href="https://litline.github.io/design/?path=/docs/components-folder--docs">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/folders-dark.svg">
      <img alt="Four folders and their rules: photo and travel; photo, japan and 2026; invoice, 2025 or 2026, not work; wedding, photo or music, not private" src="assets/readme/folders-light.svg" width="100%">
    </picture>
  </a>
</p>

```html
<a ll-folder name="Invoices" [count]="96" description="invoice, 2025 or 2026, not work"
   [all]="[['green'], ['orange', 'yellow']]" [none]="['gray']" routerLink="/folders/12"></a>
```

## Transfers you can watch

Parts travel several at a time and arrive out of order. Each dot lights up when its part arrives, so
a gap or a retry is visible.

<p align="center">
  <a href="https://litline.github.io/design/?path=/docs/components-parts--docs">
    <img alt="A file arriving in parts on the dark glass of the viewer: yellow dots are on their way, blue ones have arrived" src="assets/readme/transfer.svg" width="100%">
  </a>
</p>

```html
<ll-viewer>
  <ll-viewer-row label="Marta and Leo, final cut.mov" color="app">55 %</ll-viewer-row>
  <ll-parts [total]="280" [done]="arrived()" [active]="inFlight()" aria-label="final cut.mov" />
</ll-viewer>
```

## Music you can see

What is playing is a lit line, everywhere. A record is one groove from the edge to the label: the needle
runs along it, and the time is what turns it.

```html
<ll-groove [value]="time()" [max]="song().duration" [playing]="playing()">
  <ll-cover [src]="song().cover" [name]="song().album" shape="round" />
</ll-groove>
<ll-seek [value]="time()" [max]="song().duration" (seek)="audio.currentTime = $event" />
```

An album with no cover gets its own grooves, always the same ones for the same name. There is a whole app
in [Pages/Surco](https://litline.github.io/design/?path=/story/pages-surco--home).

## Components

<p align="center">
  <a href="https://litline.github.io/design/?path=/story/gallery--components">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/gallery-dark.png">
      <img alt="Gallery of Litline components: buttons, badges, icons, menus and form fields" src="assets/readme/gallery-light.png" width="100%">
    </picture>
  </a>
</p>

| Group | Components |
| --- | --- |
| <img alt="" src="assets/readme/spark-gray.svg" width="20" height="20" align="top"> **Brand** | [Logo](https://litline.github.io/design/?path=/docs/brand-logo--docs) |
| <img alt="" src="assets/readme/spark-blue.svg" width="20" height="20" align="top"> **Files** | [Folder](https://litline.github.io/design/?path=/docs/components-folder--docs) · [Tag](https://litline.github.io/design/?path=/docs/components-tag--docs) · [Parts](https://litline.github.io/design/?path=/docs/components-parts--docs) · [Viewer](https://litline.github.io/design/?path=/docs/components-viewer--docs) · [Dropzone](https://litline.github.io/design/?path=/docs/components-dropzone--docs) |
| <img alt="" src="assets/readme/spark-blue.svg" width="20" height="20" align="top"> **Music** | [Cover](https://litline.github.io/design/?path=/docs/components-cover--docs) · [Groove](https://litline.github.io/design/?path=/docs/components-groove--docs) · [Player](https://litline.github.io/design/?path=/docs/components-player--docs) · [Tracks](https://litline.github.io/design/?path=/docs/components-tracks--docs) · [Glyph](https://litline.github.io/design/?path=/docs/components-glyph--docs) |
| <img alt="" src="assets/readme/spark-orange.svg" width="20" height="20" align="top"> **Actions** | [Button](https://litline.github.io/design/?path=/docs/components-button--docs) · [Badge & spark](https://litline.github.io/design/?path=/docs/components-badge-spark--docs) · [Menu](https://litline.github.io/design/?path=/docs/components-menu--docs) · [Icon & divider](https://litline.github.io/design/?path=/docs/components-icon-divider--docs) |
| <img alt="" src="assets/readme/spark-pink.svg" width="20" height="20" align="top"> **Forms** | [Form field & input](https://litline.github.io/design/?path=/docs/components-form-field--docs) · [Select](https://litline.github.io/design/?path=/docs/components-select--docs) · [Autocomplete](https://litline.github.io/design/?path=/docs/components-autocomplete--docs) · [Chips](https://litline.github.io/design/?path=/docs/components-chips--docs) · [Checkbox, radio & toggles](https://litline.github.io/design/?path=/docs/components-selection-controls--docs) · [Slider](https://litline.github.io/design/?path=/docs/components-slider--docs) · [Datepicker](https://litline.github.io/design/?path=/docs/components-datepicker--docs) · [OTP input](https://litline.github.io/design/?path=/docs/components-otp-input--docs) |
| <img alt="" src="assets/readme/spark-green.svg" width="20" height="20" align="top"> **Layout and navigation** | [Card](https://litline.github.io/design/?path=/docs/components-card--docs) · [Toolbar](https://litline.github.io/design/?path=/docs/components-toolbar--docs) · [Tabs](https://litline.github.io/design/?path=/docs/components-tabs--docs) · [Sidenav](https://litline.github.io/design/?path=/docs/components-sidenav--docs) · [Stepper](https://litline.github.io/design/?path=/docs/components-stepper--docs) · [List](https://litline.github.io/design/?path=/docs/components-list--docs) · [Expansion panel](https://litline.github.io/design/?path=/docs/components-expansion-panel--docs) · [Tree](https://litline.github.io/design/?path=/docs/components-tree--docs) · [Shelf](https://litline.github.io/design/?path=/docs/components-shelf--docs) · [Bottom nav](https://litline.github.io/design/?path=/docs/components-bottom-nav--docs) |
| <img alt="" src="assets/readme/spark-yellow.svg" width="20" height="20" align="top"> **Data** | [Table & sort](https://litline.github.io/design/?path=/docs/components-table--docs) · [Paginator](https://litline.github.io/design/?path=/docs/components-paginator--docs) |
| <img alt="" src="assets/readme/spark-red.svg" width="20" height="20" align="top"> **Feedback and overlays** | [Dialog & bottom sheet](https://litline.github.io/design/?path=/docs/components-dialog--docs) · [Snack bar](https://litline.github.io/design/?path=/docs/components-snack-bar--docs) · [Alert](https://litline.github.io/design/?path=/docs/components-alert--docs) · [Progress & meter](https://litline.github.io/design/?path=/docs/components-progress-meter--docs) · [Tooltip](https://litline.github.io/design/?path=/docs/components-tooltip--docs) |

<img alt="" src="assets/readme/spark-green.svg" width="20" height="20" align="top"> **Modern Angular.** Standalone, signal inputs and no zone.js, with one entry point per component.

<img alt="" src="assets/readme/spark-blue.svg" width="20" height="20" align="top"> **Light and dark.** Follows the system, or force it with a class. Plain CSS variables and `light-dark()`.

<img alt="" src="assets/readme/spark-pink.svg" width="20" height="20" align="top"> **Self-contained.** Fonts and icons ship in the package, so there are no external requests.

<img alt="" src="assets/readme/spark-orange.svg" width="20" height="20" align="top"> **Calm when asked.** With `prefers-reduced-motion`, lines appear at once. The drawings on this page do too.

## Quick start

```bash
npm install @litline/design @angular/cdk
```

Add the theme and the fonts in `angular.json`:

```json
"styles": [
  "node_modules/@litline/design/theme.css",
  "node_modules/@litline/design/fonts/fonts.css",
  "src/styles.scss"
]
```

The icon font is whole, and weighs 1.5 MB. `npx litline-icons` leaves only the icons you use, around 40 kB: how, in the
[package README](projects/litline/README.md#only-the-icons-you-use).

Import what you use:

```ts
import { Component } from '@angular/core';
import { LlButton } from '@litline/design/button';

@Component({
  selector: 'app-upload',
  imports: [LlButton],
  template: `<button ll-button="filled">Upload</button>`,
})
export class Upload {}
```

To let people choose between light and dark, and remember it:

```ts
import { LlTheme } from '@litline/design/core';

inject(LlTheme).setMode('dark'); // 'light' | 'dark' | 'system'
```

Sass, translations and what changes when you come from shell-84 or lucernario are in the
[introduction](https://litline.github.io/design/?path=/docs/introduction--docs). The entry points are in the
[package README](projects/litline/README.md).

## Colors

<p align="center">
  <a href="https://litline.github.io/design/?path=/docs/foundations-color--docs">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/colors-dark.svg">
      <img alt="The six colors: green for Bia and success, blue for Vitral and information, pink for tags, red for errors, orange for Block IO, yellow for warnings" src="assets/readme/colors-light.svg" width="100%">
    </picture>
  </a>
</p>

| | Token | Day | Night |
| --- | --- | --- | --- |
| <img alt="" src="assets/readme/spark-green.svg" width="20" height="20" align="top"> | `--ll-green` | `#12A066` | `#3FD996` |
| <img alt="" src="assets/readme/spark-blue.svg" width="20" height="20" align="top"> | `--ll-blue` | `#1787C4` | `#46BDF5` |
| <img alt="" src="assets/readme/spark-pink.svg" width="20" height="20" align="top"> | `--ll-pink` | `#D94C97` | `#F277B6` |
| <img alt="" src="assets/readme/spark-red.svg" width="20" height="20" align="top"> | `--ll-red` | `#E0392D` | `#FF5A4D` |
| <img alt="" src="assets/readme/spark-orange.svg" width="20" height="20" align="top"> | `--ll-orange` | `#E8641B` | `#FF8A3D` |
| <img alt="" src="assets/readme/spark-yellow.svg" width="20" height="20" align="top"> | `--ll-yellow` | `#D49500` | `#FFC533` |

People can pick any of them, and gray, for their tags. There they mean nothing to the interface.
Color never goes alone: there is always a name, a symbol or a position.

## Development

The library lives in [projects/litline](projects/litline).

| Command | What it does |
| --- | --- |
| `npm run storybook` | Storybook on http://localhost:6006 with every component, the rules and whole screens |
| `npm test` | Unit tests |
| `npm run build` | Builds the library into `dist/litline` and compiles `theme.css` |
| `npm run logos` | Writes the logos as SVG into `assets/` |
| `npm run fonts` | Downloads Saira, JetBrains Mono and Material Symbols into the package |
| `npm run build-storybook` | Static Storybook in `storybook-static` |

### Releases

Push to `main` with [Conventional Commits](https://www.conventionalcommits.org) and GitHub Actions does the
rest: tests, version, notes, npm and the GitHub release. `fix:` is a patch, `feat:` a minor version, and a
`BREAKING CHANGE:` footer a major one. Any other type releases nothing. `develop` releases prereleases (`next` on npm).

The Storybook is published to [litline.github.io/design](https://litline.github.io/design/) with each push to `main`.

## License

[MIT](LICENSE)

The bundled fonts keep their own licenses: Saira and JetBrains Mono (SIL Open Font License 1.1) and
Material Symbols (Apache 2.0). Their texts are in [`fonts/LICENSES.txt`](projects/litline/fonts/LICENSES.txt) and
have to go along with the fonts when you ship them in your app.

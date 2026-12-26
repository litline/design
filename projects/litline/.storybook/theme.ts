import { create } from 'storybook/theming/create';

export type Scheme = 'light' | 'dark' | 'system';

// Storybook needs literal colors, so these repeat the values of styles/_tokens.scss.
const shared = {
  brandTitle: 'Litline',
  fontBase: "'Saira', system-ui, sans-serif",
  fontCode: "'JetBrains Mono', ui-monospace, monospace",
  appBorderRadius: 2,
  inputBorderRadius: 2,
};

const scheme = (
  base: 'light' | 'dark',
  body: string,
  raised: string,
  ink: string,
  soft: string,
  seam: string,
) =>
  create({
    ...shared,
    base,
    brandImage: `./litline-${base}.svg`,
    colorPrimary: ink,
    colorSecondary: base === 'light' ? '#12638f' : '#1787c4',
    appBg: body,
    appContentBg: body,
    appPreviewBg: body,
    appHoverBg: seam,
    appBorderColor: seam,
    textColor: ink,
    textInverseColor: body,
    textMutedColor: soft,
    barBg: body,
    barTextColor: soft,
    barHoverColor: ink,
    barSelectedColor: ink,
    buttonBg: raised,
    buttonBorder: seam,
    booleanBg: seam,
    booleanSelectedBg: raised,
    inputBg: raised,
    inputBorder: seam,
    inputTextColor: ink,
  });

const light = scheme('light', '#eceae5', '#f6f5f1', '#191a19', '#5c5e58', '#c9c7bf');
const dark = scheme('dark', '#161717', '#1d1f1f', '#e8e6df', '#9c9e97', '#313433');

export const prefersDark = matchMedia('(prefers-color-scheme: dark)');

/** Storybook theme for a value of the toolbar's scheme switch. */
export function storybookTheme(mode: Scheme) {
  return mode === 'dark' || (mode === 'system' && prefersDark.matches) ? dark : light;
}

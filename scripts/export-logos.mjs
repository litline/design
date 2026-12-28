/**
 * Writes the logos as standalone SVG files into `assets/`, from the same drawing the component uses.
 *
 *   npm run logos
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as logo from '../projects/litline/logo/drawing.ts';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../assets');
const THEMES = {
  light: {
    ink: '#191a19',
    bia: '#12a066',
    vitral: '#1787c4',
    'block-io': '#e8641b',
    surco: '#1787c4',
  },
  dark: {
    ink: '#e8e6df',
    bia: '#3fd996',
    vitral: '#46bdf5',
    'block-io': '#ff8a3d',
    surco: '#46bdf5',
  },
};
const CASE = '#161717';

const gradient = (theme) => {
  const { cx, cy } = logo.LIGHT_WAVE;
  const { inner, outer } = logo.waveRadii(0);
  const stops = logo.lightStops(logo.LIGHT_COLORS[theme]);
  // Plain radii: `fr` is not supported by every editor, so the offsets carry it.
  const at = (offset) => Math.round(((inner + offset * (outer - inner)) / outer) * 1000) / 1000;
  return (
    `<defs><radialGradient id="light" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${outer}">` +
    stops.map((s) => `<stop offset="${at(s.offset)}" stop-color="${s.color}"/>`).join('') +
    '</radialGradient></defs>'
  );
};

function draw(name, theme, { compact = false, mono = false } = {}) {
  const colors = THEMES[theme];
  const shapes =
    name === 'litline' ? logo.litline(compact) : logo.appLogo(logo.LL_APPS[name], compact);
  const paint = { ink: colors.ink, core: colors[name], light: 'url(#light)' };
  const body = shapes.map((s) => {
    const color = mono ? colors.ink : paint[s.part];
    const place = s.transform ? ` transform="${s.transform}"` : '';
    const line = s.width
      ? ` stroke="${color}" stroke-width="${Math.round(s.width * 100) / 100}" stroke-linecap="round" stroke-linejoin="round"`
      : '';
    return `<path d="${s.d}" fill="${s.filled ? color : 'none'}"${line}${place}/>`;
  });
  return (name === 'litline' && !mono ? gradient(theme) : '') + body.join('');
}

const svg = (body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" role="img"><title>${title}</title>${body}</svg>\n`;
const icon = (body, scale) =>
  `<rect width="48" height="48" rx="11" fill="${CASE}"/>` +
  `<g transform="translate(24 24) scale(${scale}) translate(-24 -24)">${body}</g>`;

await mkdir(OUT, { recursive: true });
const files = {};
for (const name of ['litline', ...Object.keys(logo.LL_APPS)]) {
  const title = name === 'litline' ? 'Litline' : logo.LL_APPS[name].name;
  for (const theme of ['light', 'dark']) {
    files[`${name}-${theme}`] = svg(draw(name, theme), title);
    files[`${name}-${theme}-small`] = svg(draw(name, theme, { compact: true }), title);
    files[`${name}-${theme}-mono`] = svg(draw(name, theme, { mono: true }), title);
  }
  files[`${name}-icon`] = svg(icon(draw(name, 'dark'), 0.64), title);
  files[`${name}-favicon`] = svg(icon(draw(name, 'dark', { compact: true }), 0.76), title);
}
files['favicon'] = files['litline-favicon'];
for (const [name, content] of Object.entries(files))
  await writeFile(join(OUT, `${name}.svg`), content);
console.log(`${Object.keys(files).length} files written to ${OUT}`);

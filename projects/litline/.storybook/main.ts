import { defineMain } from '@storybook/angular-vite/node';
import { fileURLToPath } from 'node:url';

const library = fileURLToPath(new URL('..', import.meta.url));

// Pre-bundled up front, so opening a story never makes Vite re-optimize and reload the page.
const CDK = [
  'a11y',
  'accordion',
  'bidi',
  'clipboard',
  'coercion',
  'collections',
  'dialog',
  'drag-drop',
  'keycodes',
  'layout',
  'listbox',
  'menu',
  'overlay',
  'portal',
  'private',
  'stepper',
  'table',
  'tree',
];

export default defineMain({
  stories: ['../docs/**/*.mdx', '../**/*.stories.ts'],
  // Logo and favicon, served from the root of the site.
  staticDirs: ['../../../assets'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
  framework: '@storybook/angular-vite',
  // Keeps private members out of the API tables.
  features: { docgenServer: true },
  storySorts: [
    {
      order: ['Introduction', 'Brand', 'Gallery', 'Foundations', 'Components', 'Pages'],
      method: 'alphabetical',
    },
  ],
  core: { disableTelemetry: true },
  // Resolve entry points to their sources, so stories never need a library build.
  viteFinal: (config) => {
    config.resolve ??= {};
    config.resolve.alias = [
      { find: /^@litline\/design\/([\w-]+)$/, replacement: `${library}$1/index.ts` },
      { find: /^@litline\/design$/, replacement: `${library}src/public-api.ts` },
      ...(Array.isArray(config.resolve.alias) ? config.resolve.alias : []),
    ];
    // Vite would replace `light-dark()` for old browsers, and the dark glass stops working by day.
    config.build = { ...config.build, cssTarget: 'esnext' };
    config.optimizeDeps ??= {};
    config.optimizeDeps.include = [
      ...(config.optimizeDeps.include ?? []),
      ...CDK.map((entry) => `@angular/cdk/${entry}`),
      '@angular/core/rxjs-interop',
      '@angular/forms',
      'rxjs',
    ];
    return config;
  },
});

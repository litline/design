/**
 * semantic-release (.github/workflows/main.yml): the version comes from the commits since the last one
 * (Conventional Commits), and goes to npm and to a GitHub release with the notes.
 *
 * The package carries its version (package.json and `VERSION`), so it is built again once it is known.
 *
 * main releases `latest`; develop releases prereleases on the npm dist-tag `next`.
 */
export default {
  branches: ['main', { name: 'develop', prerelease: 'next', channel: 'next' }],
  plugins: [
    '@semantic-release/commit-analyzer',
    '@semantic-release/release-notes-generator',
    [
      '@semantic-release/exec',
      { prepareCmd: 'node scripts/set-version.mjs ${nextRelease.version} && npm run build' },
    ],
    ['@semantic-release/npm', { pkgRoot: 'dist/litline' }],
    '@semantic-release/github',
  ],
};

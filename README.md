# Litline workspace

The library lives in [projects/litline](projects/litline/README.md).

```bash
npm run storybook   # components
npm test
npm run build       # dist/litline
npm run logos       # writes the logos as SVG into assets/
npm run fonts       # downloads Saira, JetBrains Mono and Material Symbols into the package
```

## Releases

Push to `main` with [Conventional Commits](https://www.conventionalcommits.org) and GitHub Actions does the
rest: tests, version, notes, npm and the GitHub release. `fix:` is a patch, `feat:` a minor version, and a
`BREAKING CHANGE:` footer a major one. Any other type releases nothing. `develop` releases prereleases (`next` on npm).

The Storybook is published to [litline.github.io/design](https://litline.github.io/design/) with each push to `main`.

# Bang & Olufsen

Clean starter scaffold for the Bang & Olufsen landing page. The previous
Keepsake demo content and assets have been removed.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Commands

```sh
npm install
npm run dev
npm run build
npm run preview
npm run images
npm run format
npm run lint
```

Place self-contained SVG images in `src/assets/images/source/`. The `images`
command optimizes SVG files and copies them to `public/images/`; no raster
variants are generated.

## Tooling

- Vite builds and serves the project; Vituum and its Pug plugin generate HTML.
- Sass provides SCSS preprocessing. PostCSS runs Autoprefixer using the
  Browserslist targets in `package.json`.
- SVGO optimizes SVG image assets.
- Prettier and Stylelint check and format source files.
- Husky and lint-staged run focused checks before commits.
- GitHub Actions builds and deploys the site to GitHub Pages.

The Vite `base` is `/landing-bang-olufsen/` for GitHub Pages.

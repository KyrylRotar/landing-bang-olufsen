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

Place original raster images in `src/assets/images/source/`. The `images`
command creates AVIF, WebP, and JPEG variants in `public/images/`.

## Tooling

- Vite builds and serves the project; Vituum and its Pug plugin generate HTML.
- Sass provides SCSS preprocessing. PostCSS runs Autoprefixer using the
  Browserslist targets in `package.json`.
- Sharp is used by the image optimization script.
- Prettier and Stylelint check and format source files.
- Husky and lint-staged run focused checks before commits.
- GitHub Actions builds and deploys the site to GitHub Pages.

The Vite `base` is `/landing-bang-olufsen/` for GitHub Pages.

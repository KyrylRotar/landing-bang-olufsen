# Bang & Olufsen

Responsive landing page built with Vite, Pug and SCSS.

## Requirements and commands

- Node.js 20.19+ or 22.12+
- npm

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
command optimizes SVG files and copies responsive SVG variants to
`public/images/`. Photographic assets are SVG wrappers containing embedded
image data; they remain SVG files and do not produce separate raster files.

## Architecture

Pug pages compose reusable components and mixins; SCSS follows a lightweight
SMACSS structure:

| Directory               | Responsibility                                          |
| ----------------------- | ------------------------------------------------------- |
| `src/pages/`            | Page entry points                                       |
| `src/layouts/`          | Shared HTML document layout                             |
| `src/components/`       | Header, hero, product sections, banner and contact form |
| `src/mixins/`           | Responsive `<picture>` and grid-item Pug mixins         |
| `src/styles/abstracts/` | Breakpoints, `mq()` mixin and design tokens             |
| `src/styles/base/`      | Reset and typography                                    |
| `src/styles/layout/`    | Container and responsive CSS Grid                       |
| `src/styles/modules/`   | BEM component styles                                    |
| `src/styles/state/`     | Interaction and state helpers                           |
| `src/styles/theme/`     | CSS custom properties generated from tokens             |
| `src/assets/`           | SVG icons and source imagery                            |
| `scripts/`              | SVG optimization and responsive image generation        |

### BEM decomposition

- `header`: `header__brand`, `header__actions`, `header__phone-link`,
  `header__menu-open`; the no-JavaScript menu state is driven by a checkbox.
- `hero`: `hero__picture`, `hero__content`, `hero__title`, `hero__link`.
- `recommended`: `recommended__grid`, `recommended__card`,
  `recommended__picture`, `recommended__name`.
- `categories`: `categories__grid`, `categories__card`, `categories__picture`,
  `categories__button`.
- `campaign-banner`: `campaign-banner__picture`.
- `timeless`: `timeless__inner`, `timeless__content`, `timeless__title`.
- `contact-us`: `contact-us__form`, `contact-us__field`,
  `contact-us__control`, `contact-us__submit`.
- Layout utilities use the `l-` prefix, for example `.l-container` and
  `.l-grid`; state classes use `is-` and `has-` prefixes.

## Responsive grid

The `.l-container` and `.l-grid` layouts are mobile-first and use the shared
`mq()` Sass mixin. The container is capped at 1260px.

| Viewport       | Columns | Column width | Gutter | Side margin |
| -------------- | ------: | -----------: | -----: | ----------: |
| 320px mobile   |       2 |     Flexible |   20px |        20px |
| 744px tablet   |       6 |         80px |   24px |        72px |
| 1260px desktop |      12 |         63px |   24px |       120px |

The category gallery uses two columns on mobile and alternating 8+4 / 4+8
column spans on desktop. Add `.l-grid--debug` to a grid to outline its items.

## Responsive screenshots

The screenshots in `docs/screenshots/` are local-build viewport captures at
320px, 744px and 1260px. They document the current layout, but are not
PerfectPixel comparison results. Re-capture them after visual changes.

| 320px mobile                                                           | 744px tablet                                                           | 1260px desktop                                                           |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Full-page local preview at 320px](docs/screenshots/viewport-320.png) | ![Full-page local preview at 744px](docs/screenshots/viewport-744.png) | ![Full-page local preview at 1260px](docs/screenshots/viewport-1260.png) |

## Validation and deployment

Local production builds and lint checks:

```sh
npm run build
npm run lint
```

The GitHub Actions workflow builds and deploys to GitHub Pages. Set the
repository's **Settings → Pages → Build and deployment → Source** to
**GitHub Actions** before expecting a live deployment. The latest recorded
deployment attempt failed because GitHub Pages was not enabled for this
repository (the deploy action returned HTTP 404). Until Pages is enabled and
the workflow succeeds, deployed W3C Validator, PageSpeed Insights and
PerfectPixel checks cannot be reported as completed. After deployment, check
the page at 320px, 744px and 1260px; target a maximum 5px visual difference
and PageSpeed scores of 90–100 on both mobile and desktop.

## Tooling

- Vite, Vituum and the Pug plugin generate the site.
- Sass compiles SCSS; PostCSS runs Autoprefixer using the Browserslist targets
  in `package.json`.
- SVGO optimizes SVG assets.
- Prettier and Stylelint format and check source files.
- Husky and lint-staged run focused checks before commits.

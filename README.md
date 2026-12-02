# Варіант 1: Bang & Olufsen

Навчальний адаптивний лендінг, реалізований за методологіями **BEM + SMACSS**
на Vite, Pug і SCSS.

| Ресурс             | Посилання / стан                                                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Макет Figma B&O v2 | URL для перегляду не був наданий; додати share-посилання з Figma                                                                                               |
| GitHub Pages       | [kyrylrotar.github.io/landing-bang-olufsen](https://kyrylrotar.github.io/landing-bang-olufsen/) — наразі повертає 404, деплой заблокований налаштуванням Pages |
| Репозиторій        | [KyrylRotar/landing-bang-olufsen](https://github.com/KyrylRotar/landing-bang-olufsen)                                                                          |

## Запуск і перевірки

Потрібні Node.js 20.19+ або 22.12+ та npm.

```sh
npm install
npm run dev
npm run build
npm run preview
npm run lint
npm run format
npm run images
```

`npm run build` спершу генерує оптимізовані SVG, а після Vite-збірки перевіряє
фізичну наявність усіх зображень і відповідність їхніх шляхів у HTML.
`npm run lint` запускає Stylelint і перевірку Prettier (`prettier --check .`).
`npm run format` форматує файли Prettier. GitHub Actions збирає та розгортає
сайт у Pages; перед деплоєм у **Settings → Pages → Build and deployment →
Source** потрібно вибрати **GitHub Actions**.

## Декомпозиція сторінки за BEM

| Блок                    | Основні елементи / призначення                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `header`                | `header__brand`, `header__actions`, `header__phone-link`, `header__menu-open`; навігація без власного JavaScript |
| `menu-overlay`          | `menu-overlay__container`, `menu-overlay__list`, `menu-overlay__link`, `menu-overlay__close`                     |
| `hero`                  | `hero__picture`, `hero__content`, `hero__title`                                                                  |
| `recommended`           | `recommended__grid`, `recommended__card`, `recommended__picture`, `recommended__name`                            |
| `categories`            | `categories__grid`, `categories__card`, `categories__picture`, `categories__view-all`                            |
| `button`                | Спільні стани кнопок: default, hover, pressed, focus                                                             |
| `campaign-banner`       | Повноширинне промозображення фіксованої висоти                                                                   |
| `timeless`              | `timeless__inner`, `timeless__content`, `timeless__title`                                                        |
| `contact-us`            | `contact-us__form`, `contact-us__field`, `contact-us__control`, `contact-us__submit`                             |
| `l-container`, `l-grid` | SMACSS layout-блоки; модифікатор `.l-grid--debug` показує межі колонок                                           |

Елементи блока позначаються `__element`, модифікатори — `--modifier`.
Префікс `l-` зарезервований для layout, `is-` і `has-` — для станів.
SCSS-правила обмежені вкладеністю до трьох рівнів; селектори з ID та
`!important` заборонені Stylelint.

## Архітектура стилів

```text
src/styles/
├── abstracts/  # breakpoints, mq(), кольори, типографіка та сітка
├── base/       # глобальний reset і типографіка HTML-елементів
├── layout/     # .l-container і .l-grid
├── modules/    # стилі окремих BEM-блоків, кожен блок у власному файлі
├── state/      # стани is-* та has-* (готове місце для state-модифікаторів)
├── theme/      # CSS custom properties із дизайн-токенів
└── main.scss   # точка входу та порядок каскаду
```

`main.scss` підключає категорії в такому порядку: abstracts, theme, base,
layout, modules, state. Abstracts містить Sass-значення та міксини; theme
перетворює дизайн-токени на CSS-змінні, доступні компонентам. Layout задає
сітку до стилів модулів, а state-стилі підключаються останніми. Порядок
визначає пріоритет рівноспецифічних правил; вищу специфічність він не скасовує.
Шрифт Manrope підключено локально як variable WOFF2 через Fontsource; він не
залежить від зовнішнього CDN.

Міксин `mq()` задає mobile-first медіазапити на 744px і 1260px. Міксин
`grid-item` додає елементам сітки колоночні span-и на мобільному, планшеті й
десктопі. `responsive-picture` формує `<picture>`, `srcset`, `sizes`,
`width`/`height` та режими завантаження.

## Адаптивна сітка

`.l-container` і `.l-grid` реалізовані на CSS Grid. Максимальна ширина
контейнера — 1260px; на мобільному зберігаються дві колонки, на планшеті — шість,
на десктопі — дванадцять. Галерея категорій має пари карток на мобільному та
чергування span-ів 8+4 / 4+8 на десктопі.

| Viewport | Колонки | Ширина колонки | Gutter | Margin |
| -------: | ------: | -------------: | -----: | -----: |
|    320px |       2 |         гнучка |   20px |   20px |
|    744px |       6 |           80px |   24px |   72px |
|   1260px |      12 |           63px |   24px |  120px |

## Зображення

Усі зображення залишені у форматі SVG відповідно до вимоги про SVG-only;
фотографії містять вбудовані растрові дані. `npm run images` оптимізує SVG і
генерує декілька SVG-розмірів для `srcset`. AVIF/WebP-варіанти не створюються.
Hero використовує `fetchpriority="high"` без lazy loading; решта зображень —
`loading="lazy"`.

## Перевірки, деплой і звіт

| Перевірка                                             | Результат                                                                                                            |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `npm run build`                                       | Успішно                                                                                                              |
| `npm run lint`                                        | Успішно: Stylelint і Prettier                                                                                        |
| Власні `<script>` у `dist/index.html` / UI-фреймворки | Не виявлені                                                                                                          |
| W3C Nu Validator — локально зібраний HTML             | 0 помилок, 0 попереджень                                                                                             |
| GitHub Pages deploy                                   | Неуспішний: GitHub Actions `deploy` повернув HTTP 404. Увімкнути Pages із джерелом GitHub Actions і повторити деплой |
| PerfectPixel, 320/744/1260, різниця ≤ 5px             | Не підтверджено: потрібен живий деплой і контрольні кадри макета                                                     |
| PageSpeed Insights, Mobile/Desktop                    | Не запускалося: опублікована сторінка недоступна                                                                     |

Останній стан workflow можна переглянути в [GitHub Actions](https://github.com/KyrylRotar/landing-bang-olufsen/actions).
W3C перевірка виконана для локального `dist/index.html`; це не скриншот
перевірки URL опублікованого сайту. Скриншоти W3C і PageSpeed не додані,
оскільки сторінка ще не опублікована; не підмінюйте їх локальними кадрами.

### Локальні кадри production-збірки

Це повносторінкові скриншоти локальної production-збірки, відданої під
GitHub Pages base path. Вони не є PerfectPixel-накладанням із макетом.

| 320px                                                                  | 744px                                                                  | 1260px                                                                   |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Production build, viewport 320px](docs/screenshots/viewport-320.jpg) | ![Production build, viewport 744px](docs/screenshots/viewport-744.jpg) | ![Production build, viewport 1260px](docs/screenshots/viewport-1260.jpg) |

## Інструменти

- Vite, Vituum і Pug генерують сторінку.
- Sass компілює SCSS; PostCSS запускає Autoprefixer за Browserslist у
  `package.json`.
- SVGO оптимізує SVG.
- Prettier і Stylelint форматують і перевіряють код.
- Husky та lint-staged запускають перевірки перед комітом.

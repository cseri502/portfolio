<h1 align="center">Portfolio Website</h1>

## 📒 Description

My personal portfolio: a minimalist, monospace, retro-terminal styled site covering my skills, education, teaching,
certificates and projects (including 3D-printable models with an in-browser STL viewer).

## 🌐 Live

**[withdavid.hu](https://withdavid.hu/)**

## 🚀 Technologies

![Vue](https://img.shields.io/badge/Vue.js-35495E?style=for-the-badge&logo=vue.js&logoColor=4FC08D)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![vue-i18n](https://img.shields.io/badge/vue--i18n-35495E?style=for-the-badge&logo=vue.js&logoColor=4FC08D)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)

## 🛠️ Development

```sh
pnpm install
pnpm dev      # local dev server
pnpm build    # type-check (vue-tsc) + production build
pnpm deploy   # build and publish dist/ to GitHub Pages
```

## 🗂️ Project structure

```
src/
├── main.ts           router (hash history, not-found guards, scroll offset) + app bootstrap
├── i18n.ts           vue-i18n setup, language detection, <html lang> / <title> sync
├── theme.ts          shared dark-mode state (@vueuse/core useDark)
├── style.css         Tailwind import, colour tokens, a few base rules
├── components/       header, footer and small UI pieces (ToggleChip, CmdLink, TagList, StlViewer…)
├── composables/      useLang: the active language, typed for indexing localized data
├── views/            Home (single page with all sections), Projects, ProjectDetails, ModelDetails
├── data/             content as JSON (see below)
└── locales/          UI strings per language: en.json, hu.json, de.json
public/               favicon, certificate PDFs, project screenshots, .stl models, CNAME
```

## ✏️ Editing content

Text is split in two places:

-   **`src/locales/*.json`**: UI strings and short copy (headings, about text, academy, footer…), one file per
    language. `en.json` is the schema: `pnpm build` fails if `hu.json` or `de.json` is missing a key.
-   **`src/data/*.json`**: structured content. Fields that need translating are objects keyed by language:
    `{ "en": "…", "hu": "…", "de": "…" }`.

| What                | File                                      | Notes                                                                                                                                   |
| ------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Skills              | `data/skills.json`                        | `{ group: [{ name, icon }] }`. `icon` is an [Iconify](https://icon-sets.iconify.design/) name; prefer single-colour icons for black logos so they stay visible in dark mode. Group labels are in `skills.groups` in the locales. |
| Spoken languages    | `data/languages.json`                     | `name` and `level` are localized.                                                                                                       |
| Education           | `data/education.json`                     | `start` / `end` years (`end: null` shows "present"); `degree`, `institution`, `description` are localized.                              |
| Academy (teaching)  | `locales/*.json` → `academy`              | Update `academy.semester` each term; it fills both the intro sentence and the heading.                                                 |
| Certificates        | `data/certificates.json`                  | PDF goes in `public/certificates/`, referenced by `file` (or `null` for no link). `category` must be one of `categories`.              |
| Projects            | `data/projects.json`                      | Unique numeric `id` (used in `#/projects/:id`); `description` and `features` are localized; `image` is a path under `public/`.         |
| Featured projects   | `views/Home.vue` → `FEATURED_PROJECT_IDS` | Project ids shown on the home page, in order.                                                                                           |
| 3D models           | `data/models.json`                        | `stlFile` is a path under `public/models/`.                                                                                             |
| Contact links       | `data/contacts.json`                      | `label`, `href`, `display`.                                                                                                             |

### Adding a language

1. Add the code to `LANGUAGES` in `src/i18n.ts` and register its messages there.
2. Create `src/locales/<code>.json` with every key from `en.json`.
3. Add the code to every localized field in `src/data/*.json`.

## 🎨 Styling

-   Everything is Tailwind utility classes in the templates; repeated patterns are small components rather than custom CSS.
-   Colours are semantic tokens (`paper`, `ink`, `muted`, `line`, `mustard`, `orange`, `red`, `teal`, `link`) defined once
    per theme at the top of `src/style.css`, so templates need no `dark:` variants. The STL viewer mirrors a few of them in
    `StlViewer.vue`.
-   Rounded corners are disabled globally (`--radius-*: initial`).

## 🚢 Deployment

GitHub Pages serves `dist/` (custom domain via `public/CNAME`). Routing uses hash URLs (`#/projects`) because Pages
can't rewrite deep links to `index.html`.

➡️ [Check out my other projects](https://github.com/cseri502)

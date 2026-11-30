# Yusuf Can Mercan · Portfolio

A bilingual Astro 7 portfolio for published Android apps. English is at `/` and Turkish is at `/tr/`. The static site is built for GitHub Pages at `https://cusufcan.github.io`.

## Run locally

Use Node 22.23.4 or newer.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The build checks Astro and TypeScript before generating `dist/`. The GitHub Pages workflow runs on pushes to `main` and can also be triggered manually.

## Add a project

Put the icon in `src/assets/projects/my-project/` and create `src/content/projects/my-project.yaml`. The filename supplies the slug for both languages.

```yaml
name: My project
order: 4                            # Lower numbers appear first
featured: false                     # Show under Other projects
type: web                           # android, web, game, or other
frame: browser                      # phone, browser, or game
palette:
  primary: "#244E8A"
  surface: "#F6F8FC"
  onSurface: "#152238"
icon: ../../assets/projects/my-project/icon.png
tagline: { en: "Reading lists", tr: "Okuma listeleri" }
summary: { en: "Save articles to read later.", tr: "Yazıları sonra okumak için kaydet." }
highlight: { en: "Organize articles with tags.", tr: "Yazıları etiketlerle düzenle." }
features:                            # Three or four cards
  - title: { en: "Save articles", tr: "Yazıları kaydet" }
    text: { en: "Add an article by its link.", tr: "Bağlantısıyla bir yazı ekle." }
  - title: { en: "Search", tr: "Ara" }
    text: { en: "Find saved articles by title.", tr: "Kaydettiğin yazıları başlığıyla bul." }
  - title: { en: "Tag articles", tr: "Yazıları etiketle" }
    text: { en: "Group your articles by topic.", tr: "Yazılarını konularına göre grupla." }
tech: [TypeScript, Astro]
version: "1.0.0"
links:                              # Each link is optional
  github: https://github.com/example/my-project
  live: https://example.com/my-project/
privacy: /my-project/privacy.html   # Optional page in public/my-project/
privacySummary: { en: "Lists stay on your device.", tr: "Listeler cihazında saklanır." }
screens:                            # Optional fallback for projects without a demo
  - src: ../../assets/projects/my-project/home.png
    alt: { en: "Reading list", tr: "Okuma listesi" }
    # locale: en                   # English is the default
```

Astro validates project data and generates WebP assets. The icon also supplies the project’s share image. Give localized fallback images matching bilingual `alt` fields.

To add a demo, create a component such as `MyProjectDemo.astro` under `src/components/demos/`. Accept `locale` and `staticPreview` props. Omit IDs and the demo footer when `staticPreview` is set. Add `demo: MyProjectDemo` and three translated `demoTips` to the project YAML. Register the interaction in `src/scripts/demos/interactive.ts` so it runs only inside the project’s `#demo`. Home previews render the initial state as inert HTML.

Shared UI strings live in `src/i18n/`. Keep the public CV and Play Store privacy URLs stable.

## Add a technology

All technologies live in `techs` in `src/profile.ts`. Add one line; the tech strip and the About skills both read from it, in list order.

```ts
{ name: 'Ktor', logo: 'siKtor', marquee: 2, skill: 'android' },
```

- `logo`: a [simple-icons](https://simpleicons.org) export name. Leave it out when the brand has no real logo there.
- `marquee`: row 1 or 2 of the tech strip. Leave it out to hide it there.
- `skill`: `android`, `testing` or `other` group in About. Leave it out to hide it there.
- `label`: `{ en, tr }` when the name differs per language.

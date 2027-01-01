# cozar.dev

Personal portfolio of **Dani Cozar**, junior software developer in Valencia, Spain. Live at [cozar.dev](https://cozar.dev) (in Spanish).

A static site built with [Astro](https://astro.build) and strict TypeScript, with no UI framework. The only client-side JavaScript handles the color theme. Styles use [`@cozardev/tokens`](https://www.npmjs.com/package/@cozardev/tokens), my own design tokens package.

## Getting started

Requires Node.js 22.23.4 or later and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev         # local development server
pnpm check       # type-check code and templates
pnpm build       # build the site into dist/
pnpm preview     # serve dist/ locally
```

## Project structure

```text
public/                  # favicons and Open Graph image
src/
  assets/projects/       # project screenshots
  components/
  content/projects/      # one Markdown file per project
  content.config.ts      # project schema, validated at build time
  i18n/es.ts             # interface text
  layouts/
  pages/                 # home, /proyectos/[slug]/ and 404
  styles/global.css      # tokens, fonts and layout
```

To add a project, create a Markdown file in `src/content/projects/`. The build fails if a private project links to its repository or if an image has no alt text.

## Deployment

**Merging into `main` publishes the site.** Cloudflare builds and deploys it automatically, and every pull request gets a preview.

See [Development and deployment](./docs/development-and-deployment.md) for the full workflow, production checks and rollback.

## License

- **Source code:** [MIT](./LICENSE).
- **Brand and graphic assets:** **not covered by the MIT license.** The "cozar" name, the monogram, the logos, the favicons, `apple-touch-icon.png`, `og.png` and the CZFinance brand shown in the demo screenshot are not licensed under MIT. All rights reserved by Daniel Cózar.

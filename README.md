# cozar.dev — Portfolio personal

Portfolio personal de **Dani Cozar** (junior software developer, Valencia), construido con [Astro](https://astro.build) en modo estático, TypeScript estricto y tokens de [`@cozardev/tokens`](https://www.npmjs.com/package/@cozardev/tokens) instalados desde npm.

Sin frameworks de UI (ni React ni similares). El único JavaScript que llega al navegador es el selector de tema (sistema / claro / oscuro).

## Comandos

```bash
pnpm install     # Instala dependencias
pnpm dev         # Servidor local de desarrollo
pnpm check       # Comprobación de tipos y plantillas Astro (astro check)
pnpm build       # Genera el sitio estático en dist/
pnpm preview     # Sirve dist/ en local para comprobar el build final
```

Requisitos: Node.js 22+ (probado con v24) y pnpm.

## Estructura

```text
public/
  favicon.svg, favicon.ico, apple-touch-icon.png   # Copiados desde la marca cozar
  og.png                                             # Imagen Open Graph común (1200×630)
src/
  assets/projects/       # Capturas optimizadas con astro:assets
  components/            # BrandLogo, SectionLabel, ThemeToggle
  content/projects/      # Un Markdown por proyecto
  content.config.ts      # Esquema Zod validado al compilar
  i18n/es.ts             # Textos de interfaz (preparado para añadir inglés)
  layouts/BaseLayout.astro
  pages/                 # Home, /proyectos/[slug]/ y 404
  styles/global.css      # Imports de @cozardev/tokens, fuentes y layout
```

El esquema de `src/content.config.ts` impide compilar si:

- un proyecto con `repoVisibility: 'private'` incluye `repoUrl`;
- una entrada define `image` sin `imageAlt`.

## Tokens y marca

Los estilos consumen `@cozardev/tokens` desde npm (nunca enlazado en local) junto con `@fontsource/ibm-plex-sans` y `@fontsource/ibm-plex-mono`.

El espaciado vertical entre secciones, el ancho máximo de lectura y el tamaño del LED también vienen del paquete (desde `0.2.0`). `src/styles/global.css` solo define `--gutter`, un alias propio del margen de página, y aplica los breakpoints del sistema documentados en el `DESIGN.md` de `@cozardev/tokens`: `48rem` para los pasos `-md` y `80rem` para los `-lg`.

## Despliegue en Cloudflare

El repositorio incluye [wrangler.jsonc](./wrangler.jsonc) preparado para servir `dist/` como static assets en Cloudflare Workers (con `not_found_handling: "404-page"` para usar `/404.html`).

- **Opción recomendada (Workers Builds conectado a GitHub):**
  - Build command: `pnpm build`
  - Deploy command: `npx wrangler deploy`
  - Rama de producción: `main` (trabajo diario en `develop`)
- **Dominio personalizado:** añadir `cozar.dev` en *Workers & Pages → Settings → Domains & Routes*. No añadas `routes` en `wrangler.jsonc` para que los despliegues no pisen la configuración del panel.
- **Despliegue manual (si hace falta):** `pnpm build && pnpm dlx wrangler deploy`

## Licencia

- **Código fuente:** licencia [MIT](./LICENSE).
- **Marca y recursos gráficos:** **fuera de la licencia MIT.** El nombre «cozar», el monograma, los logotipos, los favicons, `apple-touch-icon.png`, `og.png` y la marca de CZFinance incluida en la captura de demo no están licenciados bajo MIT y tienen todos los derechos reservados por Daniel Cózar.

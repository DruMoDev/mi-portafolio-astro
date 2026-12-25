# AGENTS.md

## Qué es

drumorera.com: la web de servicios de Dru Morera (programador freelance y creador de contenido sobre IA, @soydruia). Vende sus servicios (automatizaciones e IA, webs, tiendas Shopify, consultoría, mentoría, colaboraciones) y convierte en contactos el tráfico de sus vídeos, que llega casi siempre desde el móvil. Producto y usuarios en `PRODUCT.md`; diseños y planes en `docs/superpowers/`.

## Stack

- Astro 5.17 (salida estática con rutas `prerender = false` para la API), Tailwind 4, TypeScript 5.9.
- Cloudflare Workers con el adaptador `@astrojs/cloudflare`: Worker `dru-portfolio`, dominio drumorera.com. Email Routing (`send_email`) para el formulario de contacto; service binding `PUBLISHER` al Worker `publisher-worker` de tiktok-editor para las métricas de redes (token de solo lectura `ANALYTICS_TOKEN`); D1 propia `dru-web-leads` (binding `LEADS`, esquema en `migrations/`) para los leads del muro de las guías.
- PostHog (UE) para analítica, con aviso de cookies.
- Vitest, Prettier, ESLint (typescript-eslint estricto + eslint-plugin-astro), knip, dependency-cruiser, Husky + lint-staged.

## Comandos

- preparar un clon o worktree: `bash scripts/preparar-entorno.sh`
- dev: `npm run dev`
- test: `npm run test`
- lint: `npm run lint`
- tipos: `npm run type-check` (astro check) y `npm run typecheck` (tsc estricto sobre los `.ts`)
- formato: `npm run format` / `npm run format:check`
- código sin uso: `node_modules/.bin/knip`
- ciclos de imports: `node_modules/.bin/depcruise src scripts astro.config.mjs vitest.config.ts --ignore-known`
- build: `npm run build`
- métricas de redes: `npm run social:sync`
- desplegar: automático con Workers Builds en cada push a `main` (ver README); a mano solo en una emergencia, `npm run build && npx wrangler deploy`
- leads: `npm run leads`
- lista de espera de DForge: `npm run lista-espera`

## Mapa del código

- `src/pages/`: rutas (portada, `/guias` y `/guias/<slug>` con su `og.png`, `/dforge`, `/links`, `/privacidad`, 404, `llms.txt`, `api/` con contacto, leads, lista de espera, redes y país, `relay/` hacia PostHog).
- `src/content/guias/`: las guías en Markdown; su esquema, en `src/content.config.ts`.
- `src/components/`: componentes de Astro de la web (escenario de servicios, anillo de vídeos, modal de contacto...); el campo de email (`EmailForm`); los de las guías, en `guias/`.
- `src/layouts/`: la plantilla base de todas las páginas.
- `src/lib/`: lógica pura y testeada (validación y envío de contacto, límite por IP, relay, redes, configuración, analítica); `guias/` (pasos, muro, índice, datos estructurados) y `leads/` (altas del muro y de la lista de espera y visitas, sobre la D1).
- `src/data/`: datos editables (`site.ts`, `services.ts`, `dforge.ts` con el vídeo de `/dforge`, `social.json`).
- `src/styles/`, `src/assets/`: estilos globales e imágenes.
- `public/`: estáticos servidos tal cual (`_redirects`, `robots.txt`, iconos); `llms.txt` lo genera `src/pages/llms.txt.ts`.
- `migrations/`: esquema de la D1 de leads y lista de espera (zona protegida).
- `scripts/`: preparación del entorno y sincronización de métricas.
- `.agents/skills/`: skills del proyecto (`analiticas`).
- `docs/superpowers/`: diseños (`specs/`), planes (`plans/`) y prototipos HTML aprobados (`prototypes/`).

## Reglas del proyecto

- Español en el código nuevo, los textos y los commits. Sin rayas largas (—) en ningún texto visible.
- La estética la fijan el prototipo aprobado de cada parte (`docs/superpowers/prototypes/`) y `PRODUCT.md`: minimalista y profesional, animaciones por bloques, nunca atadas al scroll.
- Interactividad con scripts ligeros en vanilla TS dentro de los componentes; sin frameworks de UI ni librerías de animación.
- Móvil primero; foco visible, `prefers-reduced-motion`, contraste AA.
- SEO prioritario: todo lo público lleva title, description, canonical y datos estructurados.
- Lógica de servidor como función pura con dependencias inyectadas y testeada (patrón de `src/lib/contact-handler.ts`); el endpoint de `src/pages/api/` solo conecta bindings.

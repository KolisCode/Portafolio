# Portafolio personal — KolisCode / Jhohan Bustamante

Portfolio personal como desarrollador freelance. Vite 8 + React 19 + JSX.
Live en: **https://koliscode.com**

**Instrucción:** Mantén este archivo actualizado de forma proactiva.

---

## Stack

| Capa | Tecnología |
|---|---|
| Bundler | Vite 8 |
| UI | React 19 |
| Lenguaje | JavaScript (JSX) — sin TypeScript todavía |
| Estilos | CSS modules por componente |
| Fuentes | Inter (cuerpo) + JetBrains Mono (headings, código) |
| Routing | React Router 7 (SPA: `/` · `/proyectos/:slug` · `/notas` · `/notas/:slug`) |
| Contenido | Markdown (`marked`) para el blog — posts en `src/content/notas/*.md` |
| Linting | ESLint 10 + react-hooks + react-refresh |

> **Arquitectura (desde jul-2026):** dejó de ser one-page. Es una SPA con React Router.
> `main.jsx` monta `<BrowserRouter>`; `App.jsx` define las `<Routes>` bajo un `Layout`
> (Navbar + `<Outlet>` + Footer). El home vive en `pages/Home.jsx` (compone las secciones);
> cada proyecto tiene su **página de caso de estudio** en `pages/ProyectoDetalle.jsx`.
> El fallback SPA **ya existe en el droplet** (verificado en vivo 2026-07-09; server block
> real en la sección Deploy). Limitación conocida: rutas inexistentes devuelven HTTP 200
> con el `NotFound` montado (soft 404, inherente al fallback).

## Diseño "Campo de flujo" (rediseño nov-2026, rama `rediseno/campo-de-flujo`)

Serio y sobrio; la riqueza viene del **movimiento**, no de ilustraciones (el dueño rechazó
caricatura/mascotas y el enfoque GIS). Hero con canvas de partículas (`components/FlowField`)
que se arremolinan en lima bajo el cursor; títulos en Fraunces 300 que se revelan por líneas
(`.mask`); CTA magnético (`components/CtaButton`); proyectos como lista editorial con filtros
por estado y vista previa que sigue al cursor. Todo respeta `prefers-reduced-motion`.

| Variable | Valor | Uso |
|---|---|---|
| `--color-bg` | `#0b0c0d` | Fondo global |
| `--color-surface` / `-2` | `#131416` / `#1a1b1e` | Paneles |
| `--color-text` | `#ecebe6` | Texto principal |
| `--color-text-muted` / `-dim` | `#9b9a94` / `#6e6d68` | Secundario |
| `--color-accent` | `#d4f36a` | Lima — único acento |
| `--color-live` / `-dev` / `-case` | verde / ámbar / gris | Punto de estado de proyecto |
| `--font-serif` | Fraunces | Títulos |

El mark/favicon se recoloreó a la paleta nueva. ⚠️ `public/og-image.png` sigue con la paleta ámbar vieja.

## Estructura

```
src/
├── App.jsx                        ← define <Routes> (Layout → Home / ProyectoDetalle / 404)
├── main.jsx                       ← monta <BrowserRouter>
├── App.css                        ← utilidades de sección (.section, .section__label)
├── index.css                      ← variables CSS, reset, grid body, scroll-reveal classes
├── pages/
│   ├── Home.jsx                   ← compone las secciones del home + useScrollReveal
│   ├── ProyectoDetalle.jsx (.css) ← caso de estudio por proyecto (/proyectos/:slug)
│   ├── Notas.jsx (.css)           ← índice del blog (/notas)
│   ├── NotaDetalle.jsx (.css)     ← nota individual (/notas/:slug); .prose renderiza el MD
│   └── NotFound.jsx               ← 404
├── content/
│   └── notas/*.md                 ← posts del blog (frontmatter + Markdown); ver data/notas.js
├── assets/
│   ├── mark.svg                   ← logo KolisCode (también en /public/favicon.svg)
│   └── proyectos/                 ← TODAS las capturas en WebP q82 (convención: nombre-{1-4}.webp)
│       ├── tiendakit-{1-4}.webp
│       ├── lotesrb-{1-4}.webp
│       ├── biodont-{1-9}.webp     ← recapturadas 2026-11-30 de la instancia SINTÉTICA local (:3990), nunca de producción
│       ├── koliskit-{1-4}.webp    ← recapturadas 2026-07-02 de la landing live (tools nuevas visibles)
├── components/
│   ├── Layout/                    ← shell: Navbar + <Outlet> + Footer + scroll-a-hash/tope por ruta
│   ├── Navbar/                    ← route-aware: links van a `/#seccion`; active section solo en home
│   ├── Footer/                    ← marca + copyright + íconos sociales
│   ├── Carrusel/                  ← carrusel de imágenes: slide, dots, flechas, counter
│   └── Lightbox/                  ← overlay fullscreen con portal (createPortal → document.body)
├── hooks/
│   ├── useScrollReveal.js         ← IntersectionObserver fade-in al entrar al viewport
│   ├── useActiveSection.js        ← detecta sección visible → ilumina nav link activo
│   └── useTypewriter.js           ← efecto typewriter que rota frases en el Hero
├── sections/
│   ├── Hero/                      ← terminal macOS, badge disponible, typewriter, scroll arrow
│   ├── Servicios/                 ← 6 cards de oferta; cada una enlaza a un proyecto de ejemplo
│   ├── Proyectos/                 ← grid de cards con Carrusel + Lightbox
│   ├── Stack/                     ← 4 columnas por categoría con íconos SVG inline
│   ├── SobreMi/                   ← bio + koliscode.json + stats (3+ años, 5+ proyectos)
│   ├── NotasPreview/              ← teaser "Del blog": 2 notas recientes + "Ver todas →" a /notas
│   └── Contacto/                  ← LinkedIn, GitHub, Email, WhatsApp
└── data/
    ├── proyectos.js               ← fuente de verdad: imports de imágenes + metadata + caso de estudio
    └── notas.js                   ← carga los .md (import.meta.glob ?raw), parsea frontmatter, ordena por fecha
```

## Blog / Notas (`/notas`)

Posts en `src/content/notas/*.md`. **Publicar una nota = crear el `.md` + añadir su URL
(y `lastmod`) a `public/sitemap.xml`** — el sitemap es manual, no se genera en build.
Frontmatter:

```markdown
---
title: Título de la nota
date: 2026-06-20            # YYYY-MM-DD (se formatea como fecha local, sin desfase UTC)
description: Resumen de una línea (índice + SEO).
tags: MCP, arquitectura, IA # lista separada por comas
---
Cuerpo en Markdown…
```

`data/notas.js` los carga en build (`import.meta.glob` con `?raw`), parsea el frontmatter,
calcula el tiempo de lectura, ordena por fecha desc y renderiza con `marked`. El slug sale del
nombre del archivo. El HTML va por `dangerouslySetInnerHTML` (contenido propio, confiable) y se
estiliza con `.prose` en `NotaDetalle.css`. Hay 3 notas de ejemplo (MCP/GeoAgent, webhooks/
TiendaKit, multi-tenant/DentalSaaS).

## Secciones

| ID | Componente | Estado |
|---|---|---|
| `#hero` | Hero | ✅ Terminal, badge verde, typewriter 3 frases, scroll arrow |
| `#servicios` | Servicios | ✅ 6 servicios (web, e-commerce, APIs, SaaS, IA, dashboards); cada card enlaza a un proyecto de ejemplo |
| `#proyectos` | Proyectos | ✅ 5 proyectos en lista editorial con filtros por estado; cada fila enlaza a su caso |
| `#stack` | Stack | ✅ 14 tecnologías con íconos SVG |
| `#sobre-mi` | SobreMi | ✅ Bio + JSON panel + stats |
| `#notas-preview` | NotasPreview | ✅ Teaser "Del blog": 2 notas recientes + enlace a `/notas` |
| `#contacto` | Contacto | ✅ LinkedIn, GitHub, Email, WhatsApp |

Cada `/proyectos/:slug` es una página de caso de estudio (`pages/ProyectoDetalle.jsx`):
encabezado + galería/placeholder + meta sticky (rol/periodo/estado) + problema · solución ·
arquitectura · decisiones · resultados + nav anterior/siguiente.

## Proyectos en data/proyectos.js

5 proyectos (el home los ordena por estado). Campos de card:
- `id`, `slug`, `nombre`, `tagline`, `descripcion`, `stack[]`
- `estado`: `'En producción'` | `'En desarrollo'` | `'Caso de estudio'` (helper `estadoKey` → live/dev/case;
  `proyectos` se exporta ordenado por estado). Desde el 2026-10-04 (D-230) solo Biodont está en producción:
  KolisKit, TiendaKit, LotesRB y CoreFrame pasaron a *Caso de estudio* y perdieron su `demo`
- `imagenes`: imports desde `../assets/proyectos/` (vacío → placeholder de marca)
- `github`, `demo`: URLs o `''`; `destacado`: bool (opcional)

Campo `caso` (caso de estudio, opcional pero presente en los 5):
`{ rol, periodo, resumen, problema, solucion, arquitectura[], decisiones[{titulo,detalle}], resultados[] }`
La página degrada con gracia si falta cualquier bloque. Helper `getProyecto(slug)`.

**Los 5** (orden en el home = por estado): Biodont (en producción) · **GeoAgent** (en desarrollo) ·
KolisKit, TiendaKit, LotesRB (caso de estudio). ⚠️ **GeoAgent es proyecto propio de
KolisCode** — nunca atribuirlo a GeoGeeks/semillero/Esri. Sus capturas (`geoagent-1..3`) se
tomaron del frontend local **recortando la franja superior** que muestra "GeoGeeks · Esri
Colombia" (branding a revisar en la propia app).

**Retirados el 2026-11-30** por decisión del dueño (rediseño): **CoreFrame**, **Metriboard** y
**DentalSaaS** — fuera de `proyectos.js`, del sitemap y del ejemplo de Servicios; sus capturas se
borraron con `git rm` (recuperables del historial). La nota del blog sobre multi-tenant sigue
mencionando DentalSaaS en el texto, sin enlace.

Para agregar un proyecto nuevo:
1. (Opcional) capturas en `src/assets/proyectos/nombre-{1-4}.webp` + imports en `proyectos.js`
2. Agregar objeto al array con `slug` único y su `caso`
3. Añadir `https://koliscode.com/proyectos/<slug>` a `public/sitemap.xml` (es manual)

## Componentes clave

**Carrusel** — slide con CSS transform. Props: `imagenes[]`, `nombre`, `onOpen(imagenes, idx, nombre)`.
Al hacer click llama `onOpen` con el array completo + índice actual para que el Lightbox arranque en la imagen correcta.

**Lightbox** — Props: `imagenes[]`, `initialIdx`, `alt`, `onClose`.
- Usa `createPortal(…, document.body)` — CRÍTICO: sin esto, `position:fixed` queda roto porque los `[data-reveal]` tienen CSS `transform` que crea un nuevo containing block.
- Navegación interna: flechas `‹ ›` clickeables, teclado `←` `→` para pasar, `Esc` para cerrar.
- Dots en la parte inferior + counter `n / total` en la barra superior.
- Cada cambio de imagen hace fade-in con `key={idx}` en el `<img>`.

**useTypewriter** — maneja estado con `useRef` para evitar re-renders. Frases en `Hero.jsx`.

## Comandos

```bash
npm run dev       # → http://localhost:5173
npm run build     # dist/ — verificar antes de deploy
npm run preview   # sirve dist/ localmente
```

## Deploy

**Flujo canónico: `./deploy.sh`** — exige rama `master` y working tree limpio; hace
push → build → rsync de `dist/` al droplet → `nginx -t` + reload → healthcheck HTTPS.
⚠️ Tras un `git pull`, correr `npm ci` antes: el revamp añadió `react-router-dom` y
`marked`, y con `node_modules` viejo el build muere (pasó en el Mac, 2026-07-09).

Alternativa manual (sin guardas de rama/working tree — usar solo si deploy.sh no aplica):

```bash
npm run build
mcp__droplet__deploy_static({
  local_path: '/Users/Jhohan/Documents/portafolio/dist/',
  remote_path: '/var/www/portafolio'
})
```

Nginx en el droplet: `/etc/nginx/sites-enabled/koliscode.com` (no "portafolio").
Server block real (verificado 2026-07-09) — el fallback SPA ya está:

```nginx
server_name koliscode.com www.koliscode.com;
root /var/www/portafolio;
index index.html;
location / {
    try_files $uri $uri/ /index.html;
}
listen 443 ssl; # managed by Certbot
```

Verificación post-deploy: además de `/`, curl a una **ruta profunda** (`/notas` → 200
text/html) — un curl a `/` solo no detecta la pérdida del `try_files`.

## Pendientes

- **Revamp en curso (jul-2026):** Fase 1 hecha (router + páginas de caso de estudio + 3
  proyectos nuevos). Secciones **Servicios** ✅, **Blog/Notas** ✅ y **teaser de notas** ✅.
  **Transiciones de página** ✅ (fade en `route-fade`, `components/Layout/Layout.css`).
  **Capturas GeoAgent** ✅ (3) y **DentalSaaS** ✅ (3, del frontend Angular local). Orden home:
  Hero → Servicios → Proyectos → Stack → SobreMi → NotasPreview → Contacto. Pendiente: capturas de
  Metriboard (bloqueadas: su frontend es un esqueleto sin datos) y migrar a TS.
- Otro proyecto candidato: Nordik — pendiente decisión + capturas (sin deploy público:
  levantar local o placeholder de marca)
- Analytics: decidir umami/Plausible self-host vs GoatCounter vs posponer (solo falta el tag)
- Migrar a TypeScript
- **Barrido 2026-07-10 (pendientes técnicos, orden de impacto):**
  - **SEO por-ruta (ALTA):** no hay `document.title` dinámico y el `canonical`/`og:url`
    apuntan fijos al home — las 12 URLs internas del sitemap declaran `/` como canónica.
    Mínimo: hook `usePageMeta(titulo, descripcion)` por ruta; ideal: prerender de las 13
    rutas en build (SSG ligero, son estáticas y finitas)
  - **A11y Carrusel/Lightbox:** abrir el lightbox es un `<div>` con onClick sin
    role/tabIndex/teclado; el dialog no mueve el foco ni atrapa Tab
  - **Code-splitting:** bundle único 352 kB (113 kB gzip) — `React.lazy` para
    Notas/NotaDetalle/ProyectoDetalle y parsear el MD bajo demanda en `getNota`
  - **Scroll animado entre rutas:** `scroll-behavior: smooth` global + `scrollTo(0,0)`
    del Layout → usar `behavior: 'instant'` en cambios de ruta sin hash
  - **Generar sitemap en build** desde `proyectos.js` + `content/notas/` (hoy es manual)
  - Menores: `<h1>` en `/notas` (hoy arranca en h2), `noindex` en NotFound montado
    (resueltos 2026-07-16: stack de Metriboard corregido a Next.js en `proyectos.js`;
    `KolisCode/lotesRB` verificado público — el claim "código abierto" es válido)
- Biodont va sin link de demo a propósito (sistema clínico real en el droplet)
- KolisKit va sin link de GitHub: el repo `KolisCode/api` es privado

### Hecho 2026-07-02 (sesión orquestada)
- SEO: og/twitter image absolutas + og:url + canonical + theme-color + JSON-LD Person;
  robots.txt + sitemap.xml; verificación Search Console movida a `public/`
- Imágenes PNG→WebP q82 (3.8 MB → 652 KB) + lazy loading en carrusel
- `prefers-reduced-motion` (CSS global + typewriter congelado) y `:focus-visible` ámbar
- CoreFrame añadido (capturas Playwright); TiendaKit → "Lanzado" con demo
- Auditoría móvil 375/768 con Playwright: sin roturas, no hicieron falta media queries nuevas
- Capturas koliskit-* recapturadas de la landing nueva y **deployado a koliscode.com**
  (robots/sitemap/OG validados en vivo)

# Seleggio · web

Web de Seleggio, trío de violín, contrabajo y piano para bodas en Segovia. Hecha con [Astro](https://astro.build), GSAP (ScrollTrigger) y Lenis.

## Trabajar en local

```bash
npm install
npm run dev      # http://localhost:4321/seleggio-web/
npm run build    # genera dist/
npm run preview  # sirve dist/ en local
```

## Estructura

- `src/pages/index.astro`: la página, monta los componentes.
- `src/components/`: `Header`, `Intro` (galería y escenas con cuerdas), `IntroStatic` (versión sin animación para quien la tiene desactivada) y `Servicios` (trío, ceremonias, zona y contacto).
- `src/scripts/seleggio.js`: motor de animación. Arriba del todo está `CONFIG` con todo lo ajustable (duración de escenas, grosores de cuerdas…).
- `src/styles/global.css`: colores y estilos base.
- `public/images/`: fotos. `g01.jpg`–`g27.jpg` son la galería inicial; `marina-alba.jpg`, `marina-cuerdo.jpg` y `andrea-garcia.jpg` las del trío.

Añade `#debug` a la URL para ver un panel con las escenas.

## Despliegue

Cada push a `main` publica la web en GitHub Pages con `.github/workflows/deploy.yml`: https://joaquingl.github.io/seleggio-web/

Para usar un dominio propio (por ejemplo seleggio.net): en `astro.config.mjs` cambia `site` por `https://seleggio.net` y quita `base`, añade `public/CNAME` con el dominio y configúralo en Settings → Pages.

import { defineConfig } from 'astro/config';

// GitHub Pages sirve la web en https://joaquingl.github.io/seleggio-web/
// Si más adelante se usa un dominio propio (seleggio.net), cambiar site y quitar base.
export default defineConfig({
  site: 'https://joaquingl.github.io',
  base: '/seleggio-web',
  trailingSlash: 'always'
});

// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import icon from 'astro-icon';

// https://astro.build/config
export default defineConfig({
  // Update to the production domain once it is connected in Vercel.
  site: 'https://complete-tree-works.vercel.app',
  // Fully static site — Vercel serves the built files directly, no server code.
  output: 'static',
  integrations: [icon()],
  vite: {
    plugins: [tailwindcss()],
  },
});

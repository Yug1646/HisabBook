import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [svelte()],
  //? Forward /api calls to the Express server — no CORS setup needed in dev
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})

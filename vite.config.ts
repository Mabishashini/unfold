import { defineConfig } from 'vite';
import { stories } from './stories-plugin.ts';

export default defineConfig({
  // Relative paths, so the site works on GitHub Pages and on any other host.
  base: './',
  plugins: [stories()],
  build: {
    rolldownOptions: {
      output: {
        // Some hosts skip files whose name starts with an underscore.
        chunkFileNames: ({ name }) => `assets/${name.replace(/^_+/, '')}-[hash].js`,
        // The drawing tools are a file of their own. Stories then do not depend on the app, and stay saved on phones when only the app changes.
        codeSplitting: { groups: [{ name: 'draw', test: /src\/(draw|dom|content\/terms|stories\/(kit|server-kit|shapes))\.ts$/ }] },
      },
    },
  },
});

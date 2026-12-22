import { defineConfig } from 'vite';
// base './' — sayt istalgan papkadan (masalan GitHub Pages) ishlayveradi
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 900 } });

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build:offline` to output a single html file for offline presentation.
// `npm run build` for normal multi-file site (for hosting).
export default defineConfig(({ mode }) => ({
  plugins: [vue(), ...(mode === 'offline' ? [viteSingleFile()] : [])],
  base: './', // relative paths, so the site also works from a sub-folder, ie. github.io/repo-name/
}))

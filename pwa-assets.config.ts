import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// `pnpm pwa:icons` regenerates the PNG icons in public/ from public/favicon.svg. Commit the result.
export default defineConfig({
  preset: minimal2023Preset,
  images: ['public/favicon.svg']
})

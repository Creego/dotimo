import { sentryVitePlugin } from '@sentry/vite-plugin'
import react from '@vitejs/plugin-react'
import browserslistToEsbuild from 'browserslist-to-esbuild'
import { fileURLToPath, URL } from 'node:url'
import { visualizer } from 'rollup-plugin-visualizer'
import { defineConfig, loadEnv } from 'vite'
import checker from 'vite-plugin-checker'
import { VitePWA } from 'vite-plugin-pwa'

import { securityHeadersFile } from './deploy/headers-file'
import { loadAppEnv } from './deploy/load-env'
import { robotsFile } from './deploy/robots-file'
import { buildSecurityHeaders } from './deploy/security-headers'
import { sitemapFile, sitemapUrl } from './deploy/sitemap-file'
import { SITEMAP_PATHS } from './src/app/router/sitemap'

export default defineConfig(({ mode }) => {
  const env = loadAppEnv(mode) // throws with a readable message when .env is missing or invalid
  const { SENTRY_AUTH_TOKEN, SENTRY_ORG, SENTRY_PROJECT, DEV_API_PROXY } = loadEnv(mode, process.cwd(), '')
  const uploadSourceMaps = Boolean(SENTRY_AUTH_TOKEN)
  const isTest = mode === 'test'

  return {
    plugins: [
      react(),
      securityHeadersFile(env),
      robotsFile(env, sitemapUrl(env, SITEMAP_PATHS)),
      sitemapFile(env, SITEMAP_PATHS),
      VitePWA({
        disable: !env.pwa,
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
        manifest: {
          name: env.appName,
          short_name: env.appName,
          description: `${env.appName} web application`,
          theme_color: '#0f766e',
          background_color: '#f6f7f9',
          display: 'standalone',
          start_url: '/',
          icons: [
            { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
          navigateFallback: 'index.html'
        }
      }),
      // Dev only: type, ESLint and Stylelint errors as an overlay in the browser. Builds are checked by `pnpm typecheck` and CI.
      ...(isTest
        ? []
        : [
            checker({
              typescript: true,
              eslint: { lintCommand: 'eslint "./src/**/*.{ts,tsx}"', useFlatConfig: true },
              stylelint: { lintCommand: 'stylelint "./src/**/*.{css,scss}"' },
              enableBuild: false
            })
          ]),
      // With SENTRY_AUTH_TOKEN: upload source maps to Sentry, then delete them from dist (never served to users)
      ...(uploadSourceMaps
        ? [
            sentryVitePlugin({
              org: SENTRY_ORG,
              project: SENTRY_PROJECT,
              authToken: SENTRY_AUTH_TOKEN,
              release: { name: env.release || undefined },
              sourcemaps: { filesToDeleteAfterUpload: ['dist/**/*.map'] },
              telemetry: false
            })
          ]
        : []),
      // `pnpm analyze` opens a treemap of the bundle with gzip and brotli sizes
      ...(process.env.ANALYZE
        ? [visualizer({ filename: 'stats/bundle.html', template: 'treemap', gzipSize: true, brotliSize: true, open: !process.env.CI })]
        : [])
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    server: {
      host: true,
      strictPort: false,
      // Local work: `pnpm dev` serves the frontend, the backend runs separately; same-origin API calls go through this proxy
      proxy: DEV_API_PROXY ? { [env.apiUrl.startsWith('/') ? env.apiUrl : '/api']: { target: DEV_API_PROXY } } : undefined
    },
    // Production-like headers, so e2e tests run under the same CSP as real users
    preview: {
      headers: buildSecurityHeaders(env)
    },
    build: {
      target: browserslistToEsbuild(),
      sourcemap: uploadSourceMaps ? 'hidden' : false
    },
    clearScreen: true,
    logLevel: 'warn',
    css: {
      devSourcemap: true,
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
          // functions, variables and mixins are available in every component without @use
          additionalData: '@use "@/shared/styles" as *;'
        }
      }
    }
  }
})

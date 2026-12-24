import { defineConfig, mergeConfig } from 'vitest/config'

import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig({ mode: 'test', command: 'serve' }),
  defineConfig({
    test: {
      environment: 'happy-dom',
      env: { VITE_APP_ENV: 'test', VITE_APP_NAME: 'App' }, // fixed, so tests do not depend on a local .env
      setupFiles: ['./tests/setup.ts'],
      css: false,
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.spec.{ts,tsx}', 'src/**/index.ts', 'src/app/main.tsx']
      },
      projects: [
        {
          extends: true,
          test: { name: 'unit', include: ['src/**/*.spec.{ts,tsx}', 'deploy/**/*.spec.ts'] }
        },
        {
          extends: true,
          test: { name: 'integration', include: ['tests/integration/**/*.test.{ts,tsx}'] }
        }
      ]
    }
  })
)

import { defineConfig, devices } from '@playwright/test'

// E2E_BASE_URL=http://localhost:8000 runs the tests against an already running deployment (e.g. the backend serving the build)
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:4173'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry'
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } }
  ],
  // e2e runs against the production build, like a real user
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'pnpm build && pnpm preview --port 4173 --strictPort',
        // required variables, so e2e also runs on a fresh clone without .env
        env: { VITE_APP_ENV: 'production', VITE_APP_NAME: 'App', VITE_APP_URL: baseURL },
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000
      }
})

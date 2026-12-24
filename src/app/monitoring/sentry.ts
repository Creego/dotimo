import * as Sentry from '@sentry/react'

import { ENV } from '@/shared/config'

// Does nothing until VITE_SENTRY_DSN is set, so the template runs without an account.
// shortcut: no per-route transaction names, add Sentry's reactRouterV7BrowserTracingIntegration when you need them.
export const initSentry = () => {
  if (!ENV.sentryDsn) {
    return
  }

  Sentry.init({
    dsn: ENV.sentryDsn,
    environment: ENV.name,
    release: ENV.release || undefined,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: ENV.sentryTracesSampleRate
  })
}

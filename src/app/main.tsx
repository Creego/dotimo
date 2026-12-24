import '@fontsource-variable/inter'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'

import { App } from './App'
import { initAnalytics } from './monitoring/analytics'
import { initSentry } from './monitoring/sentry'
import { routes } from './router'
import '@/shared/i18n'
import './styles/index.scss'

initSentry()
initAnalytics()

createRoot(document.getElementById('app') as HTMLElement).render(
  <StrictMode>
    <App router={createBrowserRouter(routes)} />
  </StrictMode>
)

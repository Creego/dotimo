import { ROUTES } from '@/shared/config'

export const NAV_ITEMS = [
  { to: ROUTES.dashboard, labelKey: 'nav.dashboard' },
  { to: ROUTES.projects, labelKey: 'nav.projects' },
  { to: ROUTES.team, labelKey: 'nav.team' },
  { to: ROUTES.reports, labelKey: 'nav.reports' },
  { to: ROUTES.settings, labelKey: 'nav.settings' }
] as const

import { parseEnv } from './env'

export const ENV = parseEnv(import.meta.env)

export const ROUTES = {
  landing: '/',
  dashboard: '/dashboard',
  projects: '/projects',
  team: '/team',
  reports: '/reports',
  settings: '/settings',
  login: '/auth/login',
  register: '/auth/register',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password'
} as const

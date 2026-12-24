import { parseEnv } from './env'

export const ENV = parseEnv(import.meta.env)

export const ROUTES = {
  home: '/'
} as const

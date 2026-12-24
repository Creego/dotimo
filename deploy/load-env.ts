import { loadEnv } from 'vite'

import { type IEnv, parseEnv } from '../src/shared/config/env.ts'

// Same variables the app gets (.env files + process.env), validated. Tests use fixed defaults.
export const loadAppEnv = (mode: string, root = process.cwd()): IEnv => {
  const raw = loadEnv(mode, root, '')

  return parseEnv(mode === 'test' ? { VITE_APP_ENV: 'test', VITE_APP_NAME: 'App', ...raw } : raw)
}

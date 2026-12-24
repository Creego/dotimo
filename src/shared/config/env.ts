// All configuration comes from VITE_* variables (inlined at build time, so never put secrets here).
// This file has no imports and no import.meta, so vite.config.ts and Node scripts can use it too.
// Keep ENV_KEYS, .env.example and IEnv in sync: env.spec.ts checks the first two.

export const ENV_KEYS = [
  'VITE_APP_ENV',
  'VITE_APP_NAME',
  'VITE_APP_URL',
  'VITE_APP_RELEASE',
  'VITE_API_URL',
  'VITE_SENTRY_DSN',
  'VITE_SENTRY_TRACES_SAMPLE_RATE',
  'VITE_CAPTCHA_SITE_KEY',
  'VITE_OAUTH_CLIENT_ID',
  'VITE_FEATURE_PWA',
  'VITE_ANALYTICS_DOMAIN',
  'VITE_ANALYTICS_SRC'
] as const

export type EnvKey = (typeof ENV_KEYS)[number]
export type RawEnv = Partial<Record<string, string | undefined>>

const APP_ENVS = ['development', 'staging', 'production', 'test'] as const

export interface IEnv {
  name: (typeof APP_ENVS)[number]
  appName: string
  appUrl: string
  release: string
  apiUrl: string
  sentryDsn: string
  sentryTracesSampleRate: number
  captchaSiteKey: string
  oauthClientId: string
  pwa: boolean
  analyticsDomain: string
  analyticsSrc: string
}

const REQUIRED: EnvKey[] = ['VITE_APP_ENV', 'VITE_APP_NAME']
const URLS: EnvKey[] = ['VITE_APP_URL', 'VITE_SENTRY_DSN', 'VITE_ANALYTICS_SRC']

// Throws one error listing every problem, so a bad deployment config is fixed in one go.
export const parseEnv = (raw: RawEnv): IEnv => {
  const get = (key: EnvKey) => {
    return (raw[key] ?? '').trim()
  }

  const problems: string[] = []

  for (const key of REQUIRED) {
    if (!get(key)) {
      problems.push(`${key} is required`)
    }
  }

  for (const key of URLS) {
    if (get(key) && !URL.canParse(get(key))) {
      problems.push(`${key} must be a full URL, got "${get(key)}"`)
    }
  }

  // The API is usually the same origin that serves the app, so a path like /api is allowed too
  const api = get('VITE_API_URL')

  if (api && !URL.canParse(api) && !/^\/(?!\/)/.test(api)) {
    problems.push(`VITE_API_URL must be a full URL or a path like /api, got "${api}"`)
  }

  if (get('VITE_APP_ENV') && !(APP_ENVS as readonly string[]).includes(get('VITE_APP_ENV'))) {
    problems.push(`VITE_APP_ENV must be one of ${APP_ENVS.join(', ')}, got "${get('VITE_APP_ENV')}"`)
  }

  const rate = get('VITE_SENTRY_TRACES_SAMPLE_RATE') === '' ? 0.1 : Number(get('VITE_SENTRY_TRACES_SAMPLE_RATE'))

  if (Number.isNaN(rate) || rate < 0 || rate > 1) {
    problems.push(`VITE_SENTRY_TRACES_SAMPLE_RATE must be a number from 0 to 1, got "${get('VITE_SENTRY_TRACES_SAMPLE_RATE')}"`)
  }

  const pwa = get('VITE_FEATURE_PWA')

  if (pwa && pwa !== 'true' && pwa !== 'false') {
    problems.push(`VITE_FEATURE_PWA must be true or false, got "${pwa}"`)
  }

  if (problems.length > 0) {
    throw new Error(`Invalid environment (copy .env.example to .env):\n- ${problems.join('\n- ')}`)
  }

  return {
    name: get('VITE_APP_ENV') as IEnv['name'],
    appName: get('VITE_APP_NAME'),
    appUrl: get('VITE_APP_URL'),
    release: get('VITE_APP_RELEASE'),
    apiUrl: get('VITE_API_URL'),
    sentryDsn: get('VITE_SENTRY_DSN'),
    sentryTracesSampleRate: rate,
    captchaSiteKey: get('VITE_CAPTCHA_SITE_KEY'),
    oauthClientId: get('VITE_OAUTH_CLIENT_ID'),
    pwa: pwa !== 'false',
    analyticsDomain: get('VITE_ANALYTICS_DOMAIN'),
    analyticsSrc: get('VITE_ANALYTICS_SRC') || 'https://plausible.io/js/script.js'
  }
}

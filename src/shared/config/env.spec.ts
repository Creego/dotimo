import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { ENV_KEYS, parseEnv } from './env'

const valid = { VITE_APP_ENV: 'development', VITE_APP_NAME: 'App' }

describe('parseEnv', () => {
  it('needs only the required variables and defaults the rest', () => {
    expect(parseEnv(valid)).toMatchObject({
      name: 'development',
      appName: 'App',
      apiUrl: '',
      sentryDsn: '',
      sentryTracesSampleRate: 0.1,
      pwa: true,
      analyticsSrc: 'https://plausible.io/js/script.js'
    })
  })

  it('reports every problem at once', () => {
    expect(() => { return parseEnv({ VITE_API_URL: 'not a url', VITE_SENTRY_TRACES_SAMPLE_RATE: '2', VITE_FEATURE_PWA: 'yes' }) }).toThrow(
      /VITE_APP_ENV is required[\s\S]*VITE_APP_NAME is required[\s\S]*VITE_API_URL must be a full URL or a path[\s\S]*SAMPLE_RATE[\s\S]*VITE_FEATURE_PWA/
    )
  })

  it('accepts the API as a same-origin path or a full URL, rejects anything else', () => {
    expect(parseEnv({ ...valid, VITE_API_URL: '/api' }).apiUrl).toBe('/api')
    expect(parseEnv({ ...valid, VITE_API_URL: 'https://api.example.com' }).apiUrl).toBe('https://api.example.com')
    expect(() => { return parseEnv({ ...valid, VITE_API_URL: '//evil.com' }) }).toThrow(/VITE_API_URL/)
    expect(() => { return parseEnv({ ...valid, VITE_API_URL: 'api' }) }).toThrow(/VITE_API_URL/)
  })

  it('rejects an unknown environment name', () => {
    expect(() => { return parseEnv({ ...valid, VITE_APP_ENV: 'prod' }) }).toThrow(/VITE_APP_ENV must be one of/)
  })

  it('parses the feature flag and sample rate', () => {
    const env = parseEnv({ ...valid, VITE_FEATURE_PWA: 'false', VITE_SENTRY_TRACES_SAMPLE_RATE: '0.5' })

    expect(env.pwa).toBe(false)
    expect(env.sentryTracesSampleRate).toBe(0.5)
  })
})

describe('.env.example', () => {
  const lines = readFileSync('.env.example', 'utf8').split('\n')
  const keys = lines.filter((line) => { return /^[A-Z_]+=/.test(line) }).map((line) => { return line.split('=')[0] })

  it('lists every VITE_ variable of the schema, and only those', () => {
    expect(keys.filter((key) => { return key.startsWith('VITE_') }).sort()).toEqual([...ENV_KEYS].sort())
  })

  it('is a valid configuration as it stands', () => {
    expect(() => { return parseEnv(Object.fromEntries(lines.filter((l) => { return /^[A-Z_]+=/.test(l) }).map((l) => { return l.split('=') }))) })
      .not.toThrow()
  })

  it('keeps build-time secrets out of the VITE_ namespace', () => {
    expect(keys).toEqual(expect.arrayContaining(['SENTRY_AUTH_TOKEN', 'SENTRY_ORG', 'SENTRY_PROJECT']))
    expect(keys.filter((key) => { return key.startsWith('VITE_') && /TOKEN|SECRET|PASSWORD/.test(key) })).toEqual([])
  })
})

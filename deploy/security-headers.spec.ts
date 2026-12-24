import { describe, expect, it } from 'vitest'

import { parseEnv } from '../src/shared/config/env'
import { renderHeadersFile } from './headers-file'
import { buildSecurityHeaders } from './security-headers'

const base = { VITE_APP_ENV: 'production', VITE_APP_NAME: 'App' }

const csp = (extra: Record<string, string> = {}) => {
  return buildSecurityHeaders(parseEnv({ ...base, ...extra }))['Content-Security-Policy']
}

describe('security headers', () => {
  it('CSP is strict by default: no inline, no eval, no third parties', () => {
    const value = csp()

    expect(value).not.toContain('unsafe-')
    expect(value).toContain("script-src 'self';")
    expect(value).toContain("connect-src 'self';")
    expect(value).toContain("object-src 'none'")
    expect(value).toContain("frame-ancestors 'none'")
    expect(value).not.toContain('frame-src')
    expect(value.endsWith('upgrade-insecure-requests')).toBe(true)
  })

  it('opens connect-src only for the origins from the environment', () => {
    const value = csp({
      VITE_API_URL: 'https://api.example.com/v1',
      VITE_SENTRY_DSN: 'https://key@o1.ingest.sentry.io/2'
    })

    expect(value).toContain("connect-src 'self' https://api.example.com https://o1.ingest.sentry.io;")
  })

  it('allows analytics, captcha and OAuth hosts only when they are configured', () => {
    expect(csp()).not.toContain('plausible')
    expect(csp()).not.toContain('cloudflare')
    expect(csp()).not.toContain('google')

    const value = csp({ VITE_ANALYTICS_DOMAIN: 'app.example.com', VITE_CAPTCHA_SITE_KEY: 'k', VITE_OAUTH_CLIENT_ID: 'c' })

    expect(value).toContain('https://plausible.io')
    expect(value).toContain('https://challenges.cloudflare.com')
    expect(value).toContain('https://accounts.google.com')
    expect(value).toContain('frame-src https://challenges.cloudflare.com https://accounts.google.com')
  })

  it('Permissions-Policy denies powerful features by default', () => {
    const headers = buildSecurityHeaders(parseEnv(base))

    expect(headers['Permissions-Policy']).toContain('camera=()')
    expect(headers['Permissions-Policy']).toContain('geolocation=()')
  })

  it('a relative API path adds nothing to the CSP (it is the same origin)', () => {
    expect(csp({ VITE_API_URL: '/api' })).toContain("connect-src 'self';")
  })

  it('the file for the backend carries every header plus HSTS', () => {
    const env = parseEnv(base)
    const file = JSON.parse(renderHeadersFile(env))

    expect(file).toMatchObject(buildSecurityHeaders(env))
    expect(file['Strict-Transport-Security']).toContain('max-age=')
  })
})

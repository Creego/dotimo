import type { IEnv } from '../src/shared/config/env.ts'

// Security headers, built from the environment. Used by:
// - `vite preview` (so e2e runs under the real CSP);
// - the build, which writes dist/security-headers.json for the backend that serves the app (deploy/headers-file.ts).

// A relative API path (/api) is the same origin, already covered by 'self'
const origin = (url: string): string[] => {
  return URL.canParse(url) ? [new URL(url).origin] : []
}

export const buildSecurityHeaders = (env: IEnv): Record<string, string> => {
  const turnstile = env.captchaSiteKey ? ['https://challenges.cloudflare.com'] : []
  const google = env.oauthClientId ? ['https://accounts.google.com'] : []
  const analytics = env.analyticsDomain ? origin(env.analyticsSrc) : []

  const csp: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", ...analytics, ...turnstile, ...google], // no inline scripts: the theme bootstrap is public/theme-init.js
    'style-src': ["'self'"],
    'img-src': ["'self'", 'data:'],
    'font-src': ["'self'"],
    'connect-src': ["'self'", ...origin(env.apiUrl), ...origin(env.sentryDsn), ...analytics, ...google],
    'frame-src': [...turnstile, ...google],
    'worker-src': ["'self'"],
    'manifest-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"]
  }

  // Everything is denied; open a feature only for the origins that need it, e.g. camera=(self)
  const permissions = [
    'accelerometer',
    'autoplay',
    'browsing-topics',
    'camera',
    'display-capture',
    'geolocation',
    'gyroscope',
    'magnetometer',
    'microphone',
    'midi',
    'payment',
    'usb',
    'xr-spatial-tracking'
  ]

  return {
    'Content-Security-Policy': [
      ...Object.entries(csp)
        .filter(([, sources]) => {
          return sources.length > 0
        })
        .map(([directive, sources]) => {
          return [directive, ...sources].join(' ')
        }),
      'upgrade-insecure-requests'
    ].join('; '),
    'Permissions-Policy': permissions
      .map((feature) => {
        return `${feature}=()`
      })
      .join(', '),
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Cross-Origin-Opener-Policy': 'same-origin'
  }
}

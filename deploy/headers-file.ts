import type { Plugin } from 'vite'

import type { IEnv } from '../src/shared/config/env.ts'
import { buildSecurityHeaders } from './security-headers.ts'

// HSTS is only meaningful over HTTPS, so it goes to the backend's file but not to the plain-http preview server.
const HSTS = 'max-age=31536000; includeSubDomains'

export const renderHeadersFile = (env: IEnv): string => {
  return `${JSON.stringify({ ...buildSecurityHeaders(env), 'Strict-Transport-Security': HSTS }, null, 2)}\n`
}

// The production build is served by the backend, so the backend must send these headers.
// It reads dist/security-headers.json (do not serve that file to the public).
export const securityHeadersFile = (env: IEnv): Plugin => {
  return {
    name: 'security-headers-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'security-headers.json', source: renderHeadersFile(env) })
    }
  }
}

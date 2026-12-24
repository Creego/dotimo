import type { Plugin } from 'vite'

import type { IEnv } from '../src/shared/config/env.ts'

// Only a production build may be indexed. Staging, development and test builds are closed to crawlers.
// `sitemap` is the absolute sitemap.xml URL, or '' when none is built (see deploy/sitemap-file.ts).
export const renderRobots = (env: IEnv, sitemap = ''): string => {
  if (env.name !== 'production') {
    return 'User-agent: *\nDisallow: /\n'
  }

  // Login and recovery pages are not worth indexing; the internal pages need a session anyway
  return `User-agent: *\nDisallow: /auth/\n${sitemap ? `\nSitemap: ${sitemap}\n` : ''}`
}

export const robotsFile = (env: IEnv, sitemap = ''): Plugin => {
  return {
    name: 'robots-file',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: renderRobots(env, sitemap) })
    }
  }
}

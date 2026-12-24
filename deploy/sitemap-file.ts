import type { Plugin } from 'vite'

import type { IEnv } from '../src/shared/config/env.ts'

const escapeXml = (value: string): string => {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export const sitemapUrl = (env: IEnv, paths: readonly string[]): string => {
  return paths.length > 0 && env.name === 'production' && env.appUrl ? `${env.appUrl.replace(/\/$/, '')}/sitemap.xml` : ''
}

export const renderSitemap = (origin: string, paths: readonly string[], date: string): string => {
  const base = origin.replace(/\/$/, '')
  const urls = paths.map((path) => {
    return `  <url>\n    <loc>${escapeXml(`${base}${encodeURI(path)}`)}</loc>\n    <lastmod>${date}</lastmod>\n  </url>`
  })

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

// Production builds with a non-empty path list get /sitemap.xml. Other environments are closed in robots.txt anyway.
export const sitemapFile = (env: IEnv, paths: readonly string[]): Plugin => {
  return {
    name: 'sitemap-file',
    apply: 'build',
    generateBundle() {
      if (paths.length === 0 || env.name !== 'production') {
        return
      }

      if (!env.appUrl) {
        throw new Error('VITE_APP_URL is required to build sitemap.xml (SITEMAP_PATHS in src/app/router/sitemap.ts is not empty)')
      }

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: renderSitemap(env.appUrl, paths, new Date().toISOString().slice(0, 10))
      })
    }
  }
}

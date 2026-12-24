import { describe, expect, it } from 'vitest'

import { parseEnv } from '../src/shared/config/env'
import { renderSitemap, sitemapUrl } from './sitemap-file'

const env = (name: string, url = '') => {
  return parseEnv({ VITE_APP_ENV: name, VITE_APP_NAME: 'App', VITE_APP_URL: url })
}

describe('sitemap.xml', () => {
  it('lists absolute URLs with lastmod, tolerating a trailing slash in the base', () => {
    const xml = renderSitemap('https://example.com/', ['/', '/pricing'], '2026-11-05')

    expect(xml).toContain('<loc>https://example.com/</loc>')
    expect(xml).toContain('<loc>https://example.com/pricing</loc>')
    expect(xml.match(/<lastmod>2026-11-05<\/lastmod>/g)).toHaveLength(2)
  })

  it('escapes characters that are special in XML and URLs', () => {
    expect(renderSitemap('https://example.com', ['/a?b=1&c=2', '/кейсы'], '2026-11-05')).toContain(
      '<loc>https://example.com/a?b=1&amp;c=2</loc>'
    )
    expect(renderSitemap('https://example.com', ['/кейсы'], '2026-11-05')).toContain('/%D0%BA%D0%B5%D0%B9%D1%81%D1%8B')
  })

  it('is built only for production with paths and an app URL', () => {
    expect(sitemapUrl(env('production', 'https://example.com/'), ['/'])).toBe('https://example.com/sitemap.xml')
    expect(sitemapUrl(env('production', 'https://example.com'), [])).toBe('')
    expect(sitemapUrl(env('staging', 'https://example.com'), ['/'])).toBe('')
    expect(sitemapUrl(env('production'), ['/'])).toBe('')
  })
})

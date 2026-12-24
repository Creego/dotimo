import { describe, expect, it } from 'vitest'

import { parseEnv } from '../src/shared/config/env'
import { renderRobots } from './robots-file'

const robots = (name: string) => {
  return renderRobots(parseEnv({ VITE_APP_ENV: name, VITE_APP_NAME: 'App' }))
}

describe('robots.txt', () => {
  it('closes every non-production build to crawlers', () => {
    for (const name of ['development', 'staging', 'test']) {
      expect(robots(name)).toBe('User-agent: *\nDisallow: /\n')
    }
  })

  it('points to the sitemap when there is one', () => {
    const env = parseEnv({ VITE_APP_ENV: 'production', VITE_APP_NAME: 'App' })

    expect(renderRobots(env, 'https://example.com/sitemap.xml')).toBe(
      'User-agent: *\nDisallow: /auth/\n\nSitemap: https://example.com/sitemap.xml\n'
    )
  })

  it('production is open except the auth pages', () => {
    expect(robots('production')).toBe('User-agent: *\nDisallow: /auth/\n')
  })
})

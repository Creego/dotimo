import { matchRoutes } from 'react-router'

import { describe, expect, it } from 'vitest'

import { routes } from '.'
import { SITEMAP_PATHS } from './sitemap'

describe('SITEMAP_PATHS', () => {
  it('contains only real pages', () => {
    for (const path of SITEMAP_PATHS) {
      expect((matchRoutes(routes, path) ?? []).at(-1)?.route.id, `${path} is not a route`).not.toBe('not-found')
    }
  })
})

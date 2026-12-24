import { matchRoutes } from 'react-router'

import { describe, expect, it } from 'vitest'

import { routes } from '.'
import { type IRouteHandle } from './guards'
import { SITEMAP_PATHS } from './sitemap'

describe('SITEMAP_PATHS', () => {
  it('contains only real, public, indexable pages', () => {
    for (const path of SITEMAP_PATHS) {
      const matches = matchRoutes(routes, path) ?? []
      const handles = matches.map((match) => {
        return (match.route.handle ?? {}) as IRouteHandle
      })

      expect(path.startsWith('/'), path).toBe(true)
      expect(matches.at(-1)?.route.id, `${path} is not a route`).not.toBe('not-found')
      expect(
        handles.some((handle) => {
          return handle.requiresAuth
        }),
        `${path} needs a session`
      ).toBe(false)
      expect(
        handles.some((handle) => {
          return handle.guestOnly
        }),
        `${path} is an auth page`
      ).toBe(false)
      expect(path.startsWith('/auth/'), `${path} is disallowed in robots.txt`).toBe(false)
    }
  })
})

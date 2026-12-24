import { redirect, type RouteObject } from 'react-router'

import { store } from '../state/store'

import { selectIsAuthenticated } from '@/entities/user'

import { ENV, ROUTES } from '@/shared/config'

// Route `handle` (the equivalent of Vue Router's meta)
export interface IRouteHandle {
  requiresAuth?: boolean
  guestOnly?: boolean
  titleKey?: string
  descriptionKey?: string
}

// Returns true to let the visitor in, or the path to send them to.
export const authGuard = (handle: IRouteHandle, fullPath: string): string | true => {
  if (handle.requiresAuth && !selectIsAuthenticated(store.getState())) {
    return `${ROUTES.login}?${new URLSearchParams({ redirect: fullPath })}`
  }

  if (handle.guestOnly && selectIsAuthenticated(store.getState())) {
    return ROUTES.dashboard
  }

  return true
}

// Spread into a route: `{ ...guarded({ requiresAuth: true }), Component, children }`
export const guarded = (handle: IRouteHandle): Pick<RouteObject, 'handle' | 'loader'> => {
  return {
    handle,
    loader: ({ request }) => {
      const { pathname, search, hash } = new URL(request.url)
      const result = authGuard(handle, pathname + search + hash)

      return result === true ? null : redirect(result)
    }
  }
}

export const documentTitle = (titleKey: string | undefined, t: (key: string) => string): string => {
  return titleKey ? `${t(titleKey)} · ${ENV.appName}` : ENV.appName
}

import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation, useMatches } from 'react-router'

import { ENV } from '@/shared/config'

interface IRouteHandle {
  titleKey?: string
  descriptionKey?: string
}

// Top of every route: page title, meta description and scrolling on navigation.
export const Root = () => {
  const { t } = useTranslation()
  const matches = useMatches()
  const { pathname, hash } = useLocation()
  const handle = matches.at(-1)?.handle as IRouteHandle | undefined

  useEffect(() => {
    const description = document.querySelector('meta[name="description"]')

    description?.setAttribute('content', handle?.descriptionKey ? t(handle.descriptionKey) : '')
    document.title = handle?.titleKey ? `${t(handle.titleKey)} · ${ENV.appName}` : ENV.appName
  }, [handle, t])

  // Anchors (#section) scroll smoothly under the sticky header; other navigation starts at the top.
  // shortcut: the scroll position is not restored on "back", use react-router's ScrollRestoration if you need it.
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])

  return <Outlet />
}

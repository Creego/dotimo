import { createMemoryRouter, type DataRouter } from 'react-router'

import { act, render, type RenderResult, waitFor } from '@testing-library/react'
import { expect } from 'vitest'

import { App } from '@/app/App'
import { routes } from '@/app/router'

// Mounts the whole app (real router, store, i18n, layouts, pages) at the given path.
export const renderApp = async (path = '/'): Promise<RenderResult & { router: DataRouter }> => {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const utils = render(<App router={router} />)

  // loaders (guards) and lazy pages are done
  await waitFor(() => {
    expect(router.state.initialized && router.state.navigation.state === 'idle').toBe(true)
  })

  // React 19 renders router updates in a transition: wait until the page is really on screen
  await waitFor(() => {
    expect(utils.container).not.toBeEmptyDOMElement()
  })

  return { ...utils, router }
}

export const navigateTo = async (router: DataRouter, path: string) => {
  await act(async () => {
    await router.navigate(path)
  })
}

// Store changes made outside a user action have to be wrapped, so React renders them before the next assertion.
export const inAct = async (callback: () => Promise<void> | void) => {
  await act(async () => {
    await callback()
  })
}

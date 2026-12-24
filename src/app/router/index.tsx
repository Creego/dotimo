import type { RouteObject } from 'react-router'

import { MainLayout } from '../layouts/MainLayout'
import { NotFoundLayout } from '../layouts/NotFoundLayout'
import { Root } from './Root'

// Every page is loaded on demand (its own chunk). `id` and `handle` are used by tests and the page title.
export const routes: RouteObject[] = [
  {
    id: 'root',
    Component: Root,
    HydrateFallback: () => {
      return null
    },
    children: [
      {
        Component: MainLayout,
        children: [
          {
            index: true,
            id: 'configurator',
            handle: { titleKey: 'configurator.title', descriptionKey: 'configurator.description' },
            lazy: async () => {
              return { Component: (await import('@/pages/configurator')).ConfiguratorPage }
            }
          }
        ]
      },
      // 404: one screen on desktop
      {
        Component: NotFoundLayout,
        children: [
          {
            path: '*',
            id: 'not-found',
            handle: { titleKey: 'notFound.title' },
            lazy: async () => {
              return { Component: (await import('@/pages/not-found')).NotFoundPage }
            }
          }
        ]
      }
    ]
  }
]

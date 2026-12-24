import type { RouteObject } from 'react-router'

import { AuthLayout } from '../layouts/AuthLayout'
import { LandingLayout } from '../layouts/LandingLayout'
import { MainLayout } from '../layouts/MainLayout'
import { NotFoundLayout } from '../layouts/NotFoundLayout'
import { guarded } from './guards'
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
      // Public landing: no session needed, own layout, listed in sitemap.xml
      {
        Component: LandingLayout,
        children: [
          {
            index: true,
            id: 'landing',
            handle: { titleKey: 'landing.metaTitle', descriptionKey: 'landing.metaDescription' },
            lazy: async () => {
              return { Component: (await import('@/pages/landing')).LandingPage }
            }
          }
        ]
      },
      // Internal pages: need a session, scroll normally
      {
        ...guarded({ requiresAuth: true }),
        Component: MainLayout,
        children: [
          {
            path: 'dashboard',
            id: 'dashboard',
            handle: { titleKey: 'nav.dashboard' },
            lazy: async () => {
              return { Component: (await import('@/pages/dashboard')).DashboardPage }
            }
          },
          {
            path: 'projects',
            id: 'projects',
            handle: { titleKey: 'nav.projects' },
            lazy: async () => {
              return { Component: (await import('@/pages/projects')).ProjectsPage }
            }
          },
          {
            path: 'team',
            id: 'team',
            handle: { titleKey: 'nav.team' },
            lazy: async () => {
              return { Component: (await import('@/pages/team')).TeamPage }
            }
          },
          {
            path: 'reports',
            id: 'reports',
            handle: { titleKey: 'nav.reports' },
            lazy: async () => {
              return { Component: (await import('@/pages/reports')).ReportsPage }
            }
          },
          {
            path: 'settings',
            id: 'settings',
            handle: { titleKey: 'nav.settings' },
            lazy: async () => {
              return { Component: (await import('@/pages/settings')).SettingsPage }
            }
          }
        ]
      },
      // Login, sign up, password recovery: one screen on desktop
      {
        ...guarded({ guestOnly: true }),
        path: 'auth',
        Component: AuthLayout,
        children: [
          {
            path: 'login',
            id: 'login',
            handle: { titleKey: 'auth.login.submit' },
            lazy: async () => {
              return { Component: (await import('@/pages/login')).LoginPage }
            }
          },
          {
            path: 'register',
            id: 'register',
            handle: { titleKey: 'auth.register.submit' },
            lazy: async () => {
              return { Component: (await import('@/pages/register')).RegisterPage }
            }
          },
          {
            path: 'forgot-password',
            id: 'forgot-password',
            handle: { titleKey: 'auth.forgot.title' },
            lazy: async () => {
              return { Component: (await import('@/pages/forgot-password')).ForgotPasswordPage }
            }
          },
          {
            path: 'reset-password',
            id: 'reset-password',
            handle: { titleKey: 'auth.reset.title' },
            lazy: async () => {
              return { Component: (await import('@/pages/reset-password')).ResetPasswordPage }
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

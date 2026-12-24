import { store } from '@/app/state/store'

import { login } from '@/entities/user'

import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { inAct, navigateTo, renderApp } from '../helpers/renderApp'

describe('landing page', () => {
  it('is public: no redirect to login, hero and sections are shown', async () => {
    const { router } = await renderApp('/')

    expect(router.state.location.pathname).toBe('/')
    expect(router.state.matches.at(-1)?.route.id).toBe('landing')
    expect(screen.getByRole('heading', { name: 'Everything you need to ship a web app', level: 1 })).toBeInTheDocument()

    for (const name of ['Built for real work', 'Up and running in minutes', 'Questions and answers']) {
      expect(screen.getByRole('heading', { name, level: 2 })).toBeInTheDocument()
    }
  })

  it('offers sign up and log in to visitors', async () => {
    await renderApp('/')

    expect(screen.getByRole('link', { name: 'Get started free' })).toHaveAttribute('href', '/auth/register')
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/auth/login')
    expect(screen.queryByRole('link', { name: 'Open dashboard' })).not.toBeInTheDocument()
  })

  it('offers the dashboard to a signed-in user', async () => {
    const { router } = await renderApp('/auth/login')

    await inAct(() => {
      store.dispatch(login('anna@example.com'))
    })
    await navigateTo(router, '/')

    expect(screen.getAllByRole('link', { name: 'Open dashboard' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('link', { name: 'Get started free' })).not.toBeInTheDocument()
  })

  it('sets the page title and description for search engines', async () => {
    await renderApp('/')

    expect(document.title).toBe('Build on a solid foundation · App')
    expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', expect.stringContaining('starter'))
  })

  it('has section anchors in the header', async () => {
    await renderApp('/')

    const nav = screen.getByRole('navigation', { name: 'Page sections' })

    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => {
          return link.getAttribute('href')
        })
    ).toEqual(['/#features', '/#steps', '/#faq'])
  })
})

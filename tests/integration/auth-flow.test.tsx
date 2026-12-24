import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { navigateTo, renderApp } from '../helpers/renderApp'

const logIn = async (user: ReturnType<typeof userEvent.setup>, email = 'anna@example.com') => {
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Password'), 'secret123')
  await user.click(screen.getByRole('button', { name: 'Log in' }))
}

describe('auth flow', () => {
  it('redirects anonymous users from a private page to login', async () => {
    const { router } = await renderApp('/projects')

    expect(router.state.location.pathname).toBe('/auth/login')
    expect(new URLSearchParams(router.state.location.search).get('redirect')).toBe('/projects')
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
  })

  it('shows validation errors and does not log in', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/auth/login')

    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByText('Enter a valid email')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/auth/login')
  })

  it('logs in, returns to the requested page and shows the top menu with 5 pages', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/projects')

    await logIn(user)
    await screen.findByRole('heading', { name: 'Projects', level: 1 })

    expect(router.state.location.pathname).toBe('/projects')

    const nav = screen.getByRole('navigation', { name: 'Main navigation' })

    expect(nav.querySelectorAll('a')).toHaveLength(5)
  })

  it('logs out back to the login page', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/auth/login')

    await logIn(user)
    await screen.findByRole('heading', { name: 'Dashboard', level: 1 })
    await user.click(screen.getByRole('button', { name: 'User menu' }))
    await user.click(screen.getByRole('menuitem', { name: 'Log out' }))

    await screen.findByRole('heading', { name: 'Welcome back' })
    expect(router.state.location.pathname).toBe('/auth/login')
  })

  it('keeps logged in users away from the login page', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/auth/login')

    await logIn(user)
    await screen.findByRole('heading', { name: 'Dashboard', level: 1 })
    await navigateTo(router, '/auth/login')

    expect(router.state.location.pathname).toBe('/dashboard')
  })

  it('ignores an external redirect target', async () => {
    const user = userEvent.setup()
    const { router } = await renderApp('/auth/login?redirect=//evil.com')

    await logIn(user)
    await screen.findByRole('heading', { name: 'Dashboard', level: 1 })

    expect(router.state.location.pathname).toBe('/dashboard')
  })

  it('shows the 404 page for unknown urls', async () => {
    await renderApp('/no-such-page')

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})

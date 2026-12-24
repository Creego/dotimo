import { store } from '../state/store'

import { login, logout } from '@/entities/user'

import { beforeEach, describe, expect, it } from 'vitest'

import { authGuard } from './guards'

describe('authGuard', () => {
  beforeEach(() => {
    store.dispatch(logout())
  })

  it('sends anonymous users to login and remembers where they were going', () => {
    expect(authGuard({ requiresAuth: true }, '/projects')).toBe('/auth/login?redirect=%2Fprojects')
  })

  it('lets logged in users into private pages', () => {
    store.dispatch(login('anna@example.com'))

    expect(authGuard({ requiresAuth: true }, '/projects')).toBe(true)
  })

  it('sends logged in users away from guest pages', () => {
    store.dispatch(login('anna@example.com'))

    expect(authGuard({ guestOnly: true }, '/auth/login')).toBe('/dashboard')
  })

  it('lets anyone open pages without rules', () => {
    expect(authGuard({}, '/')).toBe(true)
  })
})

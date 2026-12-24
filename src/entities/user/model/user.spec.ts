import { describe, expect, it } from 'vitest'

import { login, logout, register, selectIsAuthenticated, selectUser, updateProfile, userReducer } from './user'

const state = (user: { name: string; email: string } | null) => {
  return { user: { user } }
}

describe('user slice', () => {
  it('starts logged out', () => {
    const initial = userReducer(undefined, { type: '@@init' })

    expect(selectIsAuthenticated({ user: initial })).toBe(false)
  })

  it('logs in and derives the name from the email', () => {
    const next = { user: userReducer(undefined, login('anna@example.com')) }

    expect(selectIsAuthenticated(next)).toBe(true)
    expect(selectUser(next)).toEqual({ name: 'anna', email: 'anna@example.com' })
  })

  it('logs out', () => {
    const next = userReducer(state({ name: 'anna', email: 'anna@example.com' }).user, logout())

    expect(next.user).toBeNull()
  })

  it('registers and updates the profile', () => {
    const registered = userReducer(undefined, register({ name: 'Anna', email: 'anna@example.com' }))
    const updated = userReducer(registered, updateProfile({ name: 'Anna P', email: 'anna.p@example.com' }))

    expect(updated.user?.name).toBe('Anna P')
  })
})

import { store } from './store'

import { login, logout } from '@/entities/user'

import { describe, expect, it } from 'vitest'

describe('store', () => {
  it('keeps the session in localStorage', () => {
    store.dispatch(login('anna@example.com'))

    expect(JSON.parse(localStorage.getItem('session') ?? 'null')).toEqual({ name: 'anna', email: 'anna@example.com' })

    store.dispatch(logout())

    expect(localStorage.getItem('session')).toBeNull()
  })
})

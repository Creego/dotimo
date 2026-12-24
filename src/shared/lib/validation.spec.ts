import { describe, expect, it } from 'vitest'

import { emailSchema, isEmail, isStrongPassword, passwordSchema, safeRedirect } from './validation'

describe('isEmail', () => {
  it('accepts a normal address', () => {
    expect(isEmail('anna@example.com')).toBe(true)
  })

  it.each(['', 'anna', 'anna@', '@example.com', 'anna@example', 'an na@example.com'])('rejects %j', (value) => {
    expect(isEmail(value)).toBe(false)
  })
})

describe('isStrongPassword', () => {
  it('needs at least 8 characters', () => {
    expect(isStrongPassword('1234567')).toBe(false)
    expect(isStrongPassword('12345678')).toBe(true)
  })
})

describe('schemas', () => {
  it('trim the email before checking', () => {
    expect(emailSchema.parse(' anna@example.com ')).toBe('anna@example.com')
  })

  it('reject a password shorter than 8 characters', () => {
    expect(passwordSchema.safeParse('123').success).toBe(false)
  })
})

describe('safeRedirect', () => {
  it('keeps same-origin paths', () => {
    expect(safeRedirect('/projects?tab=1')).toBe('/projects?tab=1')
  })

  it.each(['//evil.com', 'https://evil.com', 'javascript:alert(1)', undefined, ['/a']])(
    'falls back for %j',
    (value) => {
      expect(safeRedirect(value)).toBe('/')
    }
  )
})

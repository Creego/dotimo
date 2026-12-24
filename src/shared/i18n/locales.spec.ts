import { describe, expect, it } from 'vitest'

import en from './locales/en.json'
import ru from './locales/ru.json'

const keys = (node: object, prefix = ''): string[] => {
  return Object.entries(node).flatMap(([key, value]) => {
    return typeof value === 'object' ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`]
  })
}

describe('locales', () => {
  it('have the same keys in every language', () => {
    expect(keys(ru).sort()).toEqual(keys(en).sort())
  })
})

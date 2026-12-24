import { compileString } from 'sass'
import { describe, expect, it } from 'vitest'

const dir = `${process.cwd()}/src/shared/styles`

function themeColors(name: 'dark' | 'light') {
  const { css } = compileString(`@use 'themes' as *; a { @include theme-vars(${name}); }`, { loadPaths: [dir] })

  return Object.fromEntries([...css.matchAll(/--color-([\w-]+): (#[\da-f]+)/g)].map((m) => { return [m[1], m[2]] }))
}

function luminance(hex: string) {
  const full = hex.length === 4 ? [...hex.slice(1)].map((c) => { return c + c }).join('') : hex.slice(1)
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255

    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => { return y - x })

  return (hi! + 0.05) / (lo! + 0.05)
}

describe.each(['light', 'dark'] as const)('%s theme contrast (WCAG AA)', (name) => {
  const c = themeColors(name)
  const texts = ['text', 'text-muted', 'primary', 'danger', 'success', 'warning', 'info']
  const pairs = [
    ...texts.flatMap((fg) => { return ['bg', 'surface', 'surface-muted'].map((bg) => { return [fg, bg] }) }),
    ...['primary', 'primary-hover', 'primary-active', 'danger'].map((bg) => { return ['primary-contrast', bg] })
  ]

  it.each(pairs)('%s on %s is at least 4.5:1', (fg, bg) => {
    expect(contrast(c[fg!]!, c[bg!]!)).toBeGreaterThanOrEqual(4.5)
  })
})

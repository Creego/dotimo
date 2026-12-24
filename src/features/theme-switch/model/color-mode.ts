export const COLOR_MODES = ['auto', 'light', 'dark'] as const
export type ColorMode = (typeof COLOR_MODES)[number]

// Same key as public/theme-init.js, which applies the saved mode before first paint.
const STORAGE_KEY = 'color-mode'

const read = (): ColorMode => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    return (COLOR_MODES as readonly unknown[]).includes(saved) ? (saved as ColorMode) : 'auto'
  } catch {
    return 'auto'
  }
}

// 'auto' follows the system. Applied as <html data-theme="…">; no injected <style>, so the CSP is happy.
const apply = (mode: ColorMode) => {
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches

  document.documentElement.setAttribute('data-theme', mode === 'auto' ? (dark ? 'dark' : 'light') : mode)
}

let current = read()

export const setColorMode = (mode: ColorMode) => {
  current = mode

  try {
    localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    // not persisted, still applied for this visit
  }

  apply(mode)
}

apply(current)
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (current === 'auto') {
    apply('auto')
  }
})

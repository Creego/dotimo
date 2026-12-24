import '@testing-library/jest-dom/vitest'
import { store } from '@/app/state/store'

import { roomActions } from '@/entities/room'
import { setColorMode } from '@/features/theme-switch'

import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'

import { setLocale } from '@/shared/i18n'

beforeEach(() => {
  // index.html is not loaded in tests; the root route writes the page description into this tag
  if (!document.querySelector('meta[name="description"]')) {
    document.head.insertAdjacentHTML('beforeend', '<meta name="description" content="">')
  }

  localStorage.clear()
  store.dispatch(roomActions.reset())
  setColorMode('auto')
  setLocale('en')
})

afterEach(() => {
  cleanup()
})

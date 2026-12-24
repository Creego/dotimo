import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { renderApp } from '../helpers/renderApp'

// no WebGL in the test DOM: the 3D view is covered by e2e
vi.mock('@/pages/configurator/ui/Scene', () => {
  return {
    Scene: () => {
      return null
    }
  }
})

const open = async () => {
  await renderApp('/')
  await screen.findByRole('heading', { name: 'Bathroom configurator', level: 1 })

  return userEvent.setup()
}

const total = () => {
  return screen.getByRole('row', { name: /^Total/ }).textContent?.replace(/\D/g, '')
}

describe('configurator', () => {
  it('adds an item, resizes it and removes it, updating the estimate', async () => {
    const user = await open()
    const empty = total()

    await user.click(screen.getByRole('button', { name: 'Bathtub' }))
    const selected = screen.getByRole('group', { name: /^Bathtub/ })

    expect(total()).toBe(String(Number(empty) + 18000))

    await user.selectOptions(within(selected).getByLabelText('Size, cm'), '1')
    expect(total()).toBe(String(Number(empty) + 24000))

    await user.click(screen.getByRole('button', { name: 'Remove' }))
    expect(total()).toBe(empty)
  })

  it('rejects room sizes outside the limits', async () => {
    const user = await open()

    await user.clear(screen.getByLabelText('Width, m'))
    await user.type(screen.getByLabelText('Width, m'), '9')
    await user.click(screen.getByRole('button', { name: 'Apply' }))

    expect(screen.getByRole('alert')).toHaveTextContent('From 1.5 to 5')
  })

  it('switches the language and the color mode', async () => {
    const user = await open()

    await user.click(screen.getByRole('button', { name: 'Toggle theme' }))
    await user.selectOptions(screen.getByLabelText('Language'), 'ru')

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(await screen.findByRole('heading', { name: 'Конфигуратор ванной', level: 1 })).toBeInTheDocument()
  })
})

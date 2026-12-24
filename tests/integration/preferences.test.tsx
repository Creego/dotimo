import { store } from '@/app/state/store'

import { login } from '@/entities/user'

import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { inAct, navigateTo, renderApp } from '../helpers/renderApp'

const openSettings = async () => {
  const utils = await renderApp('/auth/login')

  await inAct(() => {
    store.dispatch(login('anna@example.com'))
  })
  await navigateTo(utils.router, '/settings')
  await screen.findByRole('heading', { name: 'Settings', level: 1 })

  return utils
}

describe('preferences', () => {
  it('switches the color mode and applies it to <html>', async () => {
    const user = userEvent.setup()

    await openSettings()
    await user.selectOptions(screen.getAllByLabelText('Theme')[0], 'dark')

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  })

  it('switches the language', async () => {
    const user = userEvent.setup()

    await openSettings()
    await user.selectOptions(screen.getAllByLabelText('Language')[0], 'ru')

    expect(await screen.findByRole('heading', { name: 'Настройки', level: 1 })).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('lang', 'ru')
  })

  it('saves the profile', async () => {
    const user = userEvent.setup()

    await openSettings()
    await user.clear(screen.getByLabelText('Name'))
    await user.type(screen.getByLabelText('Name'), 'Anna P')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Changes saved')).toBeInTheDocument()
    expect(store.getState().user.user?.name).toBe('Anna P')
  })
})

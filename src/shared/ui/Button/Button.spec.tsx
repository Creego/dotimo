import { MemoryRouter } from 'react-router'

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './Button'

describe('Button', () => {
  it('renders its content as a button that does not submit by default', () => {
    render(<Button>Save</Button>)

    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button')
  })

  it('is disabled and busy while loading', () => {
    render(<Button loading>Save</Button>)

    const button = screen.getByRole('button')

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })

  it('calls onClick when enabled', async () => {
    const onClick = vi.fn()

    render(<Button onClick={onClick}>Save</Button>)
    await userEvent.click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn()

    render(
      <Button
        disabled
        onClick={onClick}
      >
        Save
      </Button>
    )
    await userEvent.click(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders a link instead of a button when `to` is set', () => {
    render(
      <MemoryRouter>
        <Button to="/auth/login">Log in</Button>
      </MemoryRouter>
    )

    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/auth/login')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

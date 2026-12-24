import { Link } from 'react-router'

import clsx from 'clsx'

import styles from './Button.module.scss'
import type IButton from './Button.types'

export const Button = ({
  type = 'button',
  to,
  disabled = false,
  loading = false,
  fullWidth = false,
  variant = 'primary',
  size = 'medium',
  onClick,
  children,
  'aria-pressed': pressed
}: IButton) => {
  const className = clsx(
    styles.button,
    styles[`button--${variant}`],
    styles[`button--${size}`],
    fullWidth && styles['button--full-width']
  )

  if (to) {
    return (
      <Link
        to={to}
        className={className}
      >
        {children}
      </Link>
    )
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      aria-pressed={pressed}
      className={className}
      onClick={onClick}
    >
      {loading && (
        <span
          className={styles.button__spinner}
          aria-hidden="true"
        />
      )}

      {children}
    </button>
  )
}

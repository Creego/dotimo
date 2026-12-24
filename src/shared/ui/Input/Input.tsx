import { useId } from 'react'

import clsx from 'clsx'

import styles from './Input.module.scss'

interface IProps {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  placeholder?: string
  error?: string
  autoComplete?: string
  required?: boolean
}

export const Input = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder = '',
  error = '',
  autoComplete = 'off',
  required = false
}: IProps) => {
  const id = useId()

  return (
    <div className={styles.field}>
      <label
        htmlFor={id}
        className={styles.field__label}
      >
        {label}
      </label>

      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={clsx(styles.field__input, error && styles['field__input--error'])}
        onChange={(event) => {
          onChange(event.target.value)
        }}
      />

      {error && (
        <p
          id={`${id}-error`}
          className={styles.field__error}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  )
}

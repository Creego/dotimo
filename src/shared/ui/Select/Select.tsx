import { useId } from 'react'

import styles from './Select.module.scss'

interface IOption {
  value: string
  label: string
}

interface IProps {
  label: string
  options: IOption[]
  value: string
  onChange: (value: string) => void
  hideLabel?: boolean
}

export const Select = ({ label, options, value, onChange, hideLabel = false }: IProps) => {
  const id = useId()

  return (
    <div className={styles.select}>
      <label
        htmlFor={id}
        className={hideLabel ? styles['select__label--hidden'] : styles.select__label}
      >
        {label}
      </label>

      <select
        id={id}
        value={value}
        className={styles.select__control}
        onChange={(event) => {
          onChange(event.target.value)
        }}
      >
        {options.map((option) => {
          return (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          )
        })}
      </select>
    </div>
  )
}

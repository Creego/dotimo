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
  /** shown instead of the selected option; the list still opens on click */
  short?: string
}

export const Select = ({ label, options, value, onChange, hideLabel = false, short }: IProps) => {
  const id = useId()

  return (
    <div className={styles.select}>
      <label
        htmlFor={id}
        className={hideLabel ? styles['select__label--hidden'] : styles.select__label}
      >
        {label}
      </label>

      <div className={short ? styles.select__compact : styles.select__box}>
        {short && <span aria-hidden="true">{short}</span>}

        <select
          id={id}
          value={value}
          className={short ? styles.select__native : styles.select__control}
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
    </div>
  )
}

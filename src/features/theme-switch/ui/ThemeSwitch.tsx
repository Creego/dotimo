import { useTranslation } from 'react-i18next'

import clsx from 'clsx'

import { setColorMode } from '../model/color-mode'
import styles from './ThemeSwitch.module.scss'

export const ThemeSwitch = () => {
  const { t } = useTranslation()

  const toggle = () => {
    setColorMode(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark')
  }

  return (
    <button
      type="button"
      className={styles['theme-toggle']}
      aria-label={t('theme.toggle')}
      title={t('theme.toggle')}
      onClick={toggle}
    >
      <svg
        className={clsx(styles['theme-toggle__icon'], styles['theme-toggle__icon--moon'])}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
      </svg>

      <svg
        className={clsx(styles['theme-toggle__icon'], styles['theme-toggle__icon--sun'])}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="4"
        />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  )
}

import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'

import clsx from 'clsx'

import { NAV_ITEMS } from './nav'
import styles from './TopNav.module.scss'

export const TopNav = ({ onNavigate }: { onNavigate: () => void }) => {
  const { t } = useTranslation()

  return (
    <nav
      className={styles.nav}
      aria-label={t('nav.main')}
    >
      {NAV_ITEMS.map((item) => {
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => {
              return clsx(styles.nav__link, isActive && styles['nav__link--active'])
            }}
            onClick={onNavigate}
          >
            {t(item.labelKey)}
          </NavLink>
        )
      })}
    </nav>
  )
}

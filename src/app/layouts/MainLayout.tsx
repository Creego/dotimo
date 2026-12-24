import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'

import { Logo } from '@/shared/ui'

import clsx from 'clsx'

import { AppFooter } from './AppFooter'
import styles from './MainLayout.module.scss'
import { TopNav } from './TopNav'
import { UserMenu } from './UserMenu'
import { ROUTES } from '@/shared/config'

export const MainLayout = () => {
  const { t } = useTranslation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <div className={styles.layout}>
      <header className={styles.layout__header}>
        <div className={styles.layout__bar}>
          <Logo to={ROUTES.dashboard} />

          <div className={clsx(styles.layout__nav, isMenuOpen && styles['layout__nav--open'])}>
            <TopNav
              onNavigate={() => {
                setIsMenuOpen(false)
              }}
            />
          </div>

          <div className={styles.layout__actions}>
            <UserMenu />

            <button
              type="button"
              className={styles.layout__burger}
              aria-label={t('nav.menu')}
              aria-expanded={isMenuOpen}
              onClick={() => {
                setIsMenuOpen(!isMenuOpen)
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className={styles['layout__burger-icon']}
                aria-hidden="true"
              >
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className={styles.layout__main}>
        <Outlet />
      </main>

      <AppFooter />
    </div>
  )
}

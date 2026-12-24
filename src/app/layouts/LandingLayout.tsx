import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Link, Outlet } from 'react-router'

import { selectIsAuthenticated } from '@/entities/user'
import { LanguageSwitch } from '@/features/language-switch'
import { ThemeSwitch } from '@/features/theme-switch'

import { Button, Logo } from '@/shared/ui'

import { AppFooter } from './AppFooter'
import styles from './LandingLayout.module.scss'
import { ROUTES } from '@/shared/config'

const SECTIONS = [
  { hash: '#features', labelKey: 'landing.nav.features' },
  { hash: '#steps', labelKey: 'landing.nav.steps' },
  { hash: '#faq', labelKey: 'landing.nav.faq' }
] as const

export const LandingLayout = () => {
  const { t } = useTranslation()
  const isAuthenticated = useSelector(selectIsAuthenticated)

  return (
    <div className={styles.layout}>
      <header className={styles.layout__header}>
        <div className={styles.layout__bar}>
          <Logo />

          <nav
            className={styles.layout__sections}
            aria-label={t('landing.nav.sections')}
          >
            {SECTIONS.map((section) => {
              return (
                <Link
                  key={section.hash}
                  to={{ pathname: ROUTES.landing, hash: section.hash }}
                  className={styles['layout__section-link']}
                >
                  {t(section.labelKey)}
                </Link>
              )
            })}
          </nav>

          <div className={styles.layout__actions}>
            <ThemeSwitch />

            <LanguageSwitch />

            {isAuthenticated ? (
              <Button
                to={ROUTES.dashboard}
                size="small"
              >
                {t('landing.nav.dashboard')}
              </Button>
            ) : (
              <>
                <Button
                  to={ROUTES.login}
                  variant="ghost"
                  size="small"
                >
                  {t('landing.nav.login')}
                </Button>

                <Button
                  to={ROUTES.register}
                  size="small"
                >
                  {t('landing.nav.signup')}
                </Button>
              </>
            )}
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

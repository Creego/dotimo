import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'

import { selectIsAuthenticated } from '@/entities/user'

import { Button } from '@/shared/ui'

import styles from './HeroSection.module.scss'
import { ROUTES } from '@/shared/config'

export const HeroSection = () => {
  const { t } = useTranslation()
  const isAuthenticated = useSelector(selectIsAuthenticated)

  return (
    <section className={styles.hero}>
      <p className={styles.hero__badge}>{t('landing.hero.badge')}</p>

      <h1 className={styles.hero__title}>{t('landing.hero.title')}</h1>

      <p className={styles.hero__subtitle}>{t('landing.hero.subtitle')}</p>

      <div className={styles.hero__actions}>
        {isAuthenticated ? (
          <Button
            to={ROUTES.dashboard}
            size="large"
          >
            {t('landing.nav.dashboard')}
          </Button>
        ) : (
          <>
            <Button
              to={ROUTES.register}
              size="large"
            >
              {t('landing.hero.primary')}
            </Button>

            <Button
              to={ROUTES.login}
              variant="secondary"
              size="large"
            >
              {t('landing.hero.secondary')}
            </Button>
          </>
        )}
      </div>
    </section>
  )
}

import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'

import { selectIsAuthenticated } from '@/entities/user'

import { Button } from '@/shared/ui'

import styles from './CtaSection.module.scss'
import { ROUTES } from '@/shared/config'

export const CtaSection = () => {
  const { t } = useTranslation()
  const isAuthenticated = useSelector(selectIsAuthenticated)

  return (
    <section className={styles.cta}>
      <h2>{t('landing.cta.title')}</h2>

      <p className={styles.cta__text}>{t('landing.cta.text')}</p>

      <Button
        to={isAuthenticated ? ROUTES.dashboard : ROUTES.register}
        size="large"
      >
        {isAuthenticated ? t('landing.nav.dashboard') : t('landing.cta.button')}
      </Button>
    </section>
  )
}

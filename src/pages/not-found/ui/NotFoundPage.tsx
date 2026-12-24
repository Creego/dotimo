import { useTranslation } from 'react-i18next'

import { Link } from '@/shared/ui'

import styles from './NotFoundPage.module.scss'
import { ROUTES } from '@/shared/config'

export const NotFoundPage = () => {
  const { t } = useTranslation()

  return (
    <div className={styles['not-found']}>
      <p className={styles['not-found__code']}>{t('notFound.code')}</p>

      <h1>{t('notFound.title')}</h1>

      <p className={styles['not-found__text']}>{t('notFound.text')}</p>

      <Link to={ROUTES.dashboard}>{t('notFound.home')}</Link>
    </div>
  )
}

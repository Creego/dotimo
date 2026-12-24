import { useTranslation } from 'react-i18next'

import styles from './AppFooter.module.scss'
import { ENV } from '@/shared/config'

export const AppFooter = () => {
  const { t } = useTranslation()

  return (
    <footer className={styles.footer}>
      <p>{`© ${new Date().getFullYear()} ${ENV.appName}. ${t('footer.rights')}`}</p>
    </footer>
  )
}

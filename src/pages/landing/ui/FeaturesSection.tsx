import { useTranslation } from 'react-i18next'

import { Card } from '@/shared/ui'

import { FEATURE_IDS } from '../model/content'
import styles from './FeaturesSection.module.scss'

export const FeaturesSection = () => {
  const { t } = useTranslation()

  return (
    <section
      id="features"
      className={styles.section}
    >
      <h2>{t('landing.features.title')}</h2>

      <p className={styles.section__subtitle}>{t('landing.features.subtitle')}</p>

      <ul className={styles.section__grid}>
        {FEATURE_IDS.map((id) => {
          return (
            <li key={id}>
              <Card className={styles.feature}>
                <h3>{t(`landing.features.items.${id}.title`)}</h3>

                <p className={styles.feature__text}>{t(`landing.features.items.${id}.text`)}</p>
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

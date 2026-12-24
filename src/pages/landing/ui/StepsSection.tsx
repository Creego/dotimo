import { useTranslation } from 'react-i18next'

import { STEP_IDS } from '../model/content'
import styles from './StepsSection.module.scss'

export const StepsSection = () => {
  const { t } = useTranslation()

  return (
    <section
      id="steps"
      className={styles.steps}
    >
      <div className={styles.steps__inner}>
        <h2>{t('landing.steps.title')}</h2>

        <p className={styles.steps__subtitle}>{t('landing.steps.subtitle')}</p>

        <ol className={styles.steps__list}>
          {STEP_IDS.map((id, index) => {
            return (
              <li
                key={id}
                className={styles.step}
              >
                <span
                  className={styles.step__number}
                  aria-hidden="true"
                >
                  {index + 1}
                </span>

                <h3>{t(`landing.steps.items.${id}.title`)}</h3>

                <p className={styles.step__text}>{t(`landing.steps.items.${id}.text`)}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

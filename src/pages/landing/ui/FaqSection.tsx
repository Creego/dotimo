import { useTranslation } from 'react-i18next'

import { FAQ_IDS } from '../model/content'
import styles from './FaqSection.module.scss'

export const FaqSection = () => {
  const { t } = useTranslation()

  return (
    <section
      id="faq"
      className={styles.faq}
    >
      <h2>{t('landing.faq.title')}</h2>

      <div className={styles.faq__list}>
        {FAQ_IDS.map((id) => {
          return (
            <details
              key={id}
              className={styles.faq__item}
            >
              <summary className={styles.faq__question}>{t(`landing.faq.items.${id}.q`)}</summary>

              <p className={styles.faq__answer}>{t(`landing.faq.items.${id}.a`)}</p>
            </details>
          )
        })}
      </div>
    </section>
  )
}

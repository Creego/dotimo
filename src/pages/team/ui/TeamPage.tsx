import { useTranslation } from 'react-i18next'

import { Card } from '@/shared/ui'

import { MEMBERS } from '../model/demo'
import styles from './TeamPage.module.scss'

export const TeamPage = () => {
  const { t } = useTranslation()

  return (
    <div className={styles.page}>
      <h1>{t('team.title')}</h1>

      <p className={styles.page__subtitle}>{t('team.subtitle')}</p>

      <Card>
        <ul className={styles.page__list}>
          {MEMBERS.map((member) => {
            return (
              <li
                key={member.id}
                className={styles.member}
              >
                <span
                  className={styles.member__avatar}
                  aria-hidden="true"
                >
                  {member.name.slice(0, 1)}
                </span>

                <div className={styles.member__info}>
                  <p className={styles.member__name}>{member.name}</p>

                  <p className={styles.member__email}>{member.email}</p>
                </div>

                <span className={styles.member__role}>{t(`team.role.${member.role}`)}</span>
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}

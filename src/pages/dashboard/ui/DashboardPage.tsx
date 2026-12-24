import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'

import { selectUser } from '@/entities/user'

import { Card } from '@/shared/ui'

import clsx from 'clsx'

import { ACTIVITY, STATS } from '../model/demo'
import styles from './DashboardPage.module.scss'

export const DashboardPage = () => {
  const { t } = useTranslation()
  const name = useSelector(selectUser)?.name

  return (
    <div className={styles.page}>
      <h1>{t('dashboard.title')}</h1>

      <p className={styles.page__subtitle}>{t('dashboard.welcome', { name })}</p>

      <div className={styles.page__stats}>
        {STATS.map((stat) => {
          return (
            <Card key={stat.key}>
              <p className={styles.stat__label}>{t(`dashboard.stats.${stat.key}`)}</p>

              <p className={styles.stat__value}>{stat.value}</p>

              <p
                className={clsx(
                  styles.stat__change,
                  stat.change.startsWith('-') ? styles['stat__change--down'] : styles['stat__change--up']
                )}
              >
                {stat.change}
              </p>
            </Card>
          )
        })}
      </div>

      <Card>
        <h2>{t('dashboard.activity')}</h2>

        <ul className={styles.page__activity}>
          {ACTIVITY.map((item) => {
            return (
              <li key={item.id}>
                <span>{item.text}</span>

                <time>{item.time}</time>
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}

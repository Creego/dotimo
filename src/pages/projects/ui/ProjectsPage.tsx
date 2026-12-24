import { useTranslation } from 'react-i18next'

import { Card } from '@/shared/ui'

import clsx from 'clsx'

import { PROJECTS } from '../model/demo'
import styles from './ProjectsPage.module.scss'

export const ProjectsPage = () => {
  const { t } = useTranslation()

  return (
    <div className={styles.page}>
      <h1>{t('projects.title')}</h1>

      <p className={styles.page__subtitle}>{t('projects.subtitle')}</p>

      <div className={styles.page__grid}>
        {PROJECTS.map((project) => {
          return (
            <Card
              key={project.id}
              className={styles.project}
            >
              <h2>{project.name}</h2>

              <p className={styles.project__text}>{project.description}</p>

              <div className={styles.project__meta}>
                <span className={clsx(styles.project__status, styles[`project__status--${project.status}`])}>
                  {t(`projects.status.${project.status}`)}
                </span>

                <span>{t('projects.due', { date: project.due })}</span>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

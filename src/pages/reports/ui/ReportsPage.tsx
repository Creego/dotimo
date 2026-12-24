import { useTranslation } from 'react-i18next'

import { Card } from '@/shared/ui'

import { REPORT_ROWS } from '../model/demo'
import styles from './ReportsPage.module.scss'

export const ReportsPage = () => {
  const { t, i18n } = useTranslation()
  const number = new Intl.NumberFormat(i18n.language)

  return (
    <div className={styles.page}>
      <h1>{t('reports.title')}</h1>

      <p className={styles.page__subtitle}>{t('reports.subtitle')}</p>

      <Card className={styles['page__table-card']}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{t('reports.month')}</th>

              <th scope="col">{t('reports.revenue')}</th>

              <th scope="col">{t('reports.orders')}</th>

              <th scope="col">{t('reports.growth')}</th>
            </tr>
          </thead>

          <tbody>
            {REPORT_ROWS.map((row) => {
              return (
                <tr key={row.month}>
                  <th scope="row">{row.month}</th>

                  <td>{number.format(row.revenue)}</td>

                  <td>{number.format(row.orders)}</td>

                  <td>{`+${row.growth}%`}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </div>
  )
}

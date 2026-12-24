import { Outlet } from 'react-router'

import styles from './AuthLayout.module.scss'
import { SimpleHeader } from './SimpleHeader'

export const AuthLayout = () => {
  return (
    <div className={styles.layout}>
      <SimpleHeader />

      <main className={styles.layout__main}>
        <div className={styles.layout__card}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

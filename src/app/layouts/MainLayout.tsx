import { Outlet } from 'react-router'

import styles from './MainLayout.module.scss'
import { SimpleHeader } from './SimpleHeader'

export const MainLayout = () => {
  return (
    <div className={styles.layout}>
      <SimpleHeader />

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}

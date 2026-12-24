import { Outlet } from 'react-router'

import styles from './NotFoundLayout.module.scss'
import { SimpleHeader } from './SimpleHeader'

export const NotFoundLayout = () => {
  return (
    <div className={styles.layout}>
      <SimpleHeader />

      <main className={styles.layout__main}>
        <Outlet />
      </main>
    </div>
  )
}

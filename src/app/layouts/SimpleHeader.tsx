import { LanguageSwitch } from '@/features/language-switch'
import { ThemeSwitch } from '@/features/theme-switch'

import { Logo } from '@/shared/ui'

import styles from './SimpleHeader.module.scss'

export const SimpleHeader = () => {
  return (
    <header className={styles.header}>
      <Logo />

      <div className={styles.header__tools}>
        <ThemeSwitch />

        <LanguageSwitch />
      </div>
    </header>
  )
}

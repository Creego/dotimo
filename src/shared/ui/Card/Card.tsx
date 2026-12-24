import type { ReactNode } from 'react'

import clsx from 'clsx'

import styles from './Card.module.scss'

export const Card = ({ className, children }: { className?: string; children: ReactNode }) => {
  return <section className={clsx(styles.card, className)}>{children}</section>
}

import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'

import styles from './Link.module.scss'

interface IProps {
  to?: string
  href?: string
  children: ReactNode
}

// Internal links go through the router, external ones are plain anchors.
export const Link = ({ to = '/', href, children }: IProps) => {
  if (href) {
    return (
      <a
        href={href}
        className={styles.link}
        rel="noopener noreferrer"
        target="_blank"
      >
        {children}
      </a>
    )
  }

  return (
    <RouterLink
      to={to}
      className={styles.link}
    >
      {children}
    </RouterLink>
  )
}

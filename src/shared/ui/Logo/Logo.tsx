import { Link } from 'react-router'

import styles from './Logo.module.scss'
import { ENV } from '@/shared/config'

export const Logo = ({ to = '/' }: { to?: string }) => {
  return (
    <Link
      to={to}
      className={styles.logo}
    >
      <svg
        className={styles.logo__mark}
        viewBox="0 0 32 32"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill="currentColor"
        />

        <path
          d="M9 11l7 11 7-11"
          fill="none"
          stroke="var(--color-primary-contrast)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span className={styles.logo__text}>{ENV.appName}</span>
    </Link>
  )
}

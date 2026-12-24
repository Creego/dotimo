import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router'

import { logout, selectUser } from '@/entities/user'

import styles from './UserMenu.module.scss'
import { ROUTES } from '@/shared/config'

export const UserMenu = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useSelector(selectUser)
  const dispatch = useDispatch()

  const [isOpen, setIsOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  // Click outside closes the menu
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('click', close)

    return () => {
      document.removeEventListener('click', close)
    }
  }, [])

  const handleLogout = async () => {
    dispatch(logout())
    setIsOpen(false)
    await navigate(ROUTES.login)
  }

  return (
    <div
      ref={root}
      className={styles.user}
    >
      <button
        type="button"
        className={styles.user__trigger}
        aria-label={t('user.menu')}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => {
          setIsOpen(!isOpen)
        }}
      >
        {user?.name.slice(0, 1).toUpperCase()}
      </button>

      {isOpen && (
        <div
          className={styles.user__menu}
          role="menu"
        >
          <p className={styles.user__name}>{user?.name}</p>

          <p className={styles.user__email}>{user?.email}</p>

          <button
            type="button"
            className={styles.user__logout}
            role="menuitem"
            onClick={() => {
              void handleLogout()
            }}
          >
            {t('user.logout')}
          </button>
        </div>
      )}
    </div>
  )
}

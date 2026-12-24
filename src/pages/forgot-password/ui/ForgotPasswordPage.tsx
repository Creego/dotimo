import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button, Input, Link } from '@/shared/ui'

import styles from './ForgotPasswordPage.module.scss'
import { ROUTES } from '@/shared/config'
import { isEmail } from '@/shared/lib'

export const ForgotPasswordPage = () => {
  const { t } = useTranslation()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [isSent, setIsSent] = useState(false)

  // DEMO: no backend. Always show the same message so the form never reveals which emails exist.
  const submit = (event: FormEvent) => {
    event.preventDefault()

    const next = isEmail(email) ? '' : t('auth.invalidEmail')

    setError(next)
    setIsSent(!next)
  }

  return (
    <div className={styles.auth}>
      <h1>{t('auth.forgot.title')}</h1>

      <p className={styles.auth__subtitle}>{t('auth.forgot.subtitle')}</p>

      <form
        className={styles.auth__form}
        noValidate
        onSubmit={submit}
      >
        <Input
          label={t('auth.email')}
          error={error}
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />

        {isSent && (
          <p
            className={styles.auth__notice}
            role="status"
          >
            {t('auth.forgot.sent')}
          </p>
        )}

        <Button
          type="submit"
          fullWidth
        >
          {t('auth.forgot.submit')}
        </Button>
      </form>

      <div className={styles.auth__links}>
        <Link to={ROUTES.login}>{t('auth.forgot.back')}</Link>
      </div>
    </div>
  )
}

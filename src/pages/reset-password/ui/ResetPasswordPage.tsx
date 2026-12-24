import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button, Input, Link } from '@/shared/ui'

import styles from './ResetPasswordPage.module.scss'
import { ROUTES } from '@/shared/config'
import { isStrongPassword } from '@/shared/lib'

export const ResetPasswordPage = () => {
  const { t } = useTranslation()

  const [form, setForm] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({ password: '', confirm: '' })
  const [isDone, setIsDone] = useState(false)

  // DEMO: a real page reads the reset token from the link and sends it with the new password.
  const submit = (event: FormEvent) => {
    event.preventDefault()

    const next = {
      password: isStrongPassword(form.password) ? '' : t('auth.passwordShort'),
      confirm: form.confirm === form.password ? '' : t('auth.passwordMismatch')
    }

    setErrors(next)
    setIsDone(!next.password && !next.confirm)
  }

  return (
    <div className={styles.auth}>
      <h1>{t('auth.reset.title')}</h1>

      <p className={styles.auth__subtitle}>{t('auth.reset.subtitle')}</p>

      <form
        className={styles.auth__form}
        noValidate
        onSubmit={submit}
      >
        <Input
          label={t('auth.password')}
          error={errors.password}
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(password) => {
            setForm({ ...form, password })
          }}
        />

        <Input
          label={t('auth.confirmPassword')}
          error={errors.confirm}
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={(confirm) => {
            setForm({ ...form, confirm })
          }}
        />

        {isDone && (
          <p
            className={styles.auth__notice}
            role="status"
          >
            {t('auth.reset.done')}
          </p>
        )}

        <Button
          type="submit"
          fullWidth
        >
          {t('auth.reset.submit')}
        </Button>
      </form>

      <div className={styles.auth__links}>
        <Link to={ROUTES.login}>{t('auth.forgot.back')}</Link>
      </div>
    </div>
  )
}

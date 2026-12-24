import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useNavigate, useSearchParams } from 'react-router'

import { login } from '@/entities/user'

import { Button, Input, Link } from '@/shared/ui'

import styles from './LoginPage.module.scss'
import { ROUTES } from '@/shared/config'
import { isEmail, safeRedirect } from '@/shared/lib'

export const LoginPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const dispatch = useDispatch()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({ email: '', password: '' })
  const [isLoading, setIsLoading] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()

    const next = {
      email: isEmail(form.email) ? '' : t('auth.invalidEmail'),
      password: form.password ? '' : t('auth.required')
    }

    setErrors(next)

    if (next.email || next.password) {
      return
    }

    setIsLoading(true)
    dispatch(login(form.email))
    await navigate(safeRedirect(params.get('redirect'), ROUTES.dashboard))
  }

  return (
    <div className={styles.auth}>
      <h1>{t('auth.login.title')}</h1>

      <p className={styles.auth__subtitle}>{t('auth.login.subtitle')}</p>

      <form
        className={styles.auth__form}
        noValidate
        onSubmit={(event) => {
          void submit(event)
        }}
      >
        <Input
          label={t('auth.email')}
          error={errors.email}
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(email) => {
            setForm({ ...form, email })
          }}
        />

        <Input
          label={t('auth.password')}
          error={errors.password}
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={(password) => {
            setForm({ ...form, password })
          }}
        />

        <Button
          type="submit"
          loading={isLoading}
          fullWidth
        >
          {t('auth.login.submit')}
        </Button>
      </form>

      <div className={styles.auth__links}>
        <Link to={ROUTES.forgotPassword}>{t('auth.login.forgot')}</Link>

        <span>
          {t('auth.login.noAccount')} <Link to={ROUTES.register}>{t('auth.login.register')}</Link>
        </span>
      </div>
    </div>
  )
}

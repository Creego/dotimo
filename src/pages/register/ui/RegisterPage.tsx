import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router'

import { register } from '@/entities/user'

import { Button, Input, Link } from '@/shared/ui'

import styles from './RegisterPage.module.scss'
import { ROUTES } from '@/shared/config'
import { isEmail, isStrongPassword } from '@/shared/lib'

export const RegisterPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({ name: '', email: '', password: '', confirm: '' })
  const [isLoading, setIsLoading] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()

    const next = {
      name: form.name.trim() ? '' : t('auth.required'),
      email: isEmail(form.email) ? '' : t('auth.invalidEmail'),
      password: isStrongPassword(form.password) ? '' : t('auth.passwordShort'),
      confirm: form.confirm === form.password ? '' : t('auth.passwordMismatch')
    }

    setErrors(next)

    if (Object.values(next).some(Boolean)) {
      return
    }

    setIsLoading(true)
    dispatch(register({ name: form.name.trim(), email: form.email }))
    await navigate(ROUTES.dashboard)
  }

  return (
    <div className={styles.auth}>
      <h1>{t('auth.register.title')}</h1>

      <p className={styles.auth__subtitle}>{t('auth.register.subtitle')}</p>

      <form
        className={styles.auth__form}
        noValidate
        onSubmit={(event) => {
          void submit(event)
        }}
      >
        <Input
          label={t('auth.name')}
          error={errors.name}
          autoComplete="name"
          value={form.name}
          onChange={(name) => {
            setForm({ ...form, name })
          }}
        />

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

        <Button
          type="submit"
          loading={isLoading}
          fullWidth
        >
          {t('auth.register.submit')}
        </Button>
      </form>

      <div className={styles.auth__links}>
        <span>
          {t('auth.register.haveAccount')} <Link to={ROUTES.login}>{t('auth.register.login')}</Link>
        </span>
      </div>
    </div>
  )
}

import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'

import { selectUser, updateProfile } from '@/entities/user'
import { LanguageSwitch } from '@/features/language-switch'
import { ThemeSwitch } from '@/features/theme-switch'

import { Button, Card, Input } from '@/shared/ui'

import styles from './SettingsPage.module.scss'
import { isEmail } from '@/shared/lib'

export const SettingsPage = () => {
  const { t } = useTranslation()
  const user = useSelector(selectUser)
  const dispatch = useDispatch()

  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '' })
  const [errors, setErrors] = useState({ name: '', email: '' })
  const [isSaved, setIsSaved] = useState(false)

  const save = (event: FormEvent) => {
    event.preventDefault()

    const next = {
      name: form.name.trim() ? '' : t('auth.required'),
      email: isEmail(form.email) ? '' : t('auth.invalidEmail')
    }

    setErrors(next)
    setIsSaved(false)

    if (next.name || next.email) {
      return
    }

    dispatch(updateProfile({ name: form.name.trim(), email: form.email.trim() }))
    setIsSaved(true)
  }

  return (
    <div className={styles.page}>
      <h1>{t('settings.title')}</h1>

      <Card>
        <h2>{t('settings.profile')}</h2>

        <form
          className={styles.page__form}
          noValidate
          onSubmit={save}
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

          {isSaved && (
            <p
              className={styles.page__saved}
              role="status"
            >
              {t('settings.saved')}
            </p>
          )}

          <div>
            <Button type="submit">{t('common.save')}</Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2>{t('settings.preferences')}</h2>

        <div className={styles.page__prefs}>
          <div>
            <p className={styles['page__pref-label']}>{t('theme.label')}</p>

            <ThemeSwitch />
          </div>

          <div>
            <p className={styles['page__pref-label']}>{t('language.label')}</p>

            <LanguageSwitch />
          </div>
        </div>
      </Card>
    </div>
  )
}

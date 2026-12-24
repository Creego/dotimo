import { useTranslation } from 'react-i18next'

import { Select } from '@/shared/ui'

import { type Locale, LOCALES, setLocale, useLocale } from '@/shared/i18n'

const NAMES: Record<Locale, string> = { en: 'English', ru: 'Русский' }

export const LanguageSwitch = () => {
  const { t } = useTranslation()
  const locale = useLocale()

  const options = LOCALES.map((value) => {
    return { value, label: NAMES[value] }
  })

  return (
    <Select
      label={t('language.label')}
      options={options}
      value={locale}
      hideLabel
      short={locale.toUpperCase()}
      onChange={(value) => {
        setLocale(value as Locale)
      }}
    />
  )
}

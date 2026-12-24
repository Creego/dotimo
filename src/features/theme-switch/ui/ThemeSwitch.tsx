import { useTranslation } from 'react-i18next'

import { Select } from '@/shared/ui'

import { COLOR_MODES, type ColorMode, useColorMode } from '../model/color-mode'

export const ThemeSwitch = () => {
  const { t } = useTranslation()
  const [mode, setMode] = useColorMode()

  const options = COLOR_MODES.map((value) => {
    return { value, label: t(`theme.${value}`) }
  })

  return (
    <Select
      label={t('theme.label')}
      options={options}
      value={mode}
      hideLabel
      onChange={(value) => {
        setMode(value as ColorMode)
      }}
    />
  )
}

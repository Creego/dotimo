import { initReactI18next, useTranslation } from 'react-i18next'

import i18n from 'i18next'

import en from './locales/en.json'
import ru from './locales/ru.json'

export const LOCALES = ['en', 'ru'] as const
export type Locale = (typeof LOCALES)[number]

const STORAGE_KEY = 'locale'

const isLocale = (value: unknown): value is Locale => {
  return (LOCALES as readonly unknown[]).includes(value)
}

const readSaved = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // storage can be blocked (private mode): fall back to the browser language
  }
}

// Persisted choice wins over the browser language
const detectLocale = (): Locale => {
  const saved = readSaved()
  const browser = navigator.language.slice(0, 2)

  if (isLocale(saved)) {
    return saved
  }

  return isLocale(browser) ? browser : 'en'
}

void i18n.use(initReactI18next).init({
  lng: detectLocale(),
  fallbackLng: 'en',
  resources: { en: { translation: en }, ru: { translation: ru } },
  interpolation: { escapeValue: false }, // React already escapes
  initAsync: false
})

document.documentElement.lang = i18n.language

export const setLocale = (value: Locale) => {
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch {
    // not persisted, still applied for this visit
  }

  void i18n.changeLanguage(value)
  document.documentElement.lang = value
}

// Re-renders the component when the language changes
export const useLocale = (): Locale => {
  const { i18n: instance } = useTranslation()

  return isLocale(instance.language) ? instance.language : 'en'
}

export { default as i18n } from 'i18next'

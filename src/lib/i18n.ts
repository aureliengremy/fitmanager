// i18n Configuration
// Internationalization setup with react-i18next

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import English translations
import enCommon from '@/locales/en/common.json';
import enAuth from '@/locales/en/auth.json';

// Import French translations
import frCommon from '@/locales/fr/common.json';
import frAuth from '@/locales/fr/auth.json';

// Supported languages
export const supportedLanguages = ['en', 'fr'] as const;
export type SupportedLanguage = (typeof supportedLanguages)[number];

// Language display names
export const languageNames: Record<SupportedLanguage, string> = {
  en: 'English',
  fr: 'Français',
};

i18n
  // Detect user language from browser/localStorage
  .use(LanguageDetector)
  // Pass i18n instance to react-i18next
  .use(initReactI18next)
  // Initialize i18next
  .init({
    resources: {
      en: {
        common: enCommon,
        auth: enAuth,
      },
      fr: {
        common: frCommon,
        auth: frAuth,
      },
    },
    // Fallback language when translation is missing
    fallbackLng: 'en',
    // Default namespace
    defaultNS: 'common',
    // Available namespaces
    ns: ['common', 'auth'],
    // Interpolation settings
    interpolation: {
      // React already escapes values
      escapeValue: false,
    },
    // Language detection settings
    detection: {
      // Order of language detection methods
      order: ['localStorage', 'navigator', 'htmlTag'],
      // Cache detected language in localStorage
      caches: ['localStorage'],
      // LocalStorage key
      lookupLocalStorage: 'fitmanager-language',
    },
    // React settings
    react: {
      // Suspend while translations load
      useSuspense: false,
    },
  });

export default i18n;

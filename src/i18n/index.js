/**
 * i18n/index.js
 *
 * Internationalization configuration for Osaka Sky Watch
 * Uses react-i18next with browser language detection
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files
import en from './locales/en.json';
import ja from './locales/ja.json';
import id from './locales/id.json';
import es from './locales/es.json';

// Available languages configuration
export const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'id', name: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'es', name: 'Español', flag: '🇪🇸' }
];

// Initialize i18next
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ja: { translation: ja },
      id: { translation: id },
      es: { translation: es }
    },
    fallbackLng: 'en',
    debug: false,

    // Language detection options
    detection: {
      // Order of detection methods
      order: ['localStorage', 'navigator', 'htmlTag'],
      // Cache the detected language in localStorage
      caches: ['localStorage'],
      // localStorage key
      lookupLocalStorage: 'osaka-sky-watch-lang'
    },

    interpolation: {
      escapeValue: false // React already escapes values
    }
  });

export default i18n;

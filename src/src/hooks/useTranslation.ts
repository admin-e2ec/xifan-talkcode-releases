/**
 * Translation hook with shared React Context
 * All components using useTranslation() share the same language state.
 * When any component calls changeLanguage(), all components update.
 */

import { createContext, useContext, useState, useEffect, useCallback, createElement } from 'react';
import type { ReactNode } from 'react';
import translations, { SupportedLanguage, type Translations } from '../i18n/translations';

/**
 * Detect user's preferred UI language
 * Priority: localStorage > system language > default (en)
 */
function detectUILanguage(): SupportedLanguage {
  try {
    // Check localStorage first
    const stored = localStorage.getItem('uiLanguage');

    // Handle backward compatibility: migrate old 'zh' to 'zh-CN' or 'zh-TW'
    if (stored === 'zh') {
      const systemLang = navigator.language.toLowerCase();
      const newLang = (systemLang.startsWith('zh-tw') || systemLang.startsWith('zh-hk'))
        ? 'zh-TW'
        : 'zh-CN';
      localStorage.setItem('uiLanguage', newLang);
      return newLang;
    }

    // Check if stored value is one of the supported languages
    if (stored && ['en', 'zh-CN', 'zh-TW', 'ja', 'ko'].includes(stored)) {
      return stored as SupportedLanguage;
    }

    // Fall back to system language detection
    const systemLang = navigator.language.toLowerCase();

    // Detect Chinese variants (Traditional vs Simplified)
    if (systemLang.startsWith('zh-tw') || systemLang.startsWith('zh-hk')) {
      return 'zh-TW';
    }
    if (systemLang.startsWith('zh')) {
      return 'zh-CN';
    }

    // Detect Japanese
    if (systemLang.startsWith('ja')) {
      return 'ja';
    }

    // Detect Korean
    if (systemLang.startsWith('ko')) {
      return 'ko';
    }

    // Default to English
    return 'en';
  } catch {
    return 'en';
  }
}

interface TranslationContextValue {
  t: Translations;
  currentLanguage: SupportedLanguage;
  changeLanguage: (lang: SupportedLanguage) => void;
  isCJKUI: boolean;
  isChineseUI: boolean;
}

const TranslationContext = createContext<TranslationContextValue | null>(null);

export function TranslationProvider({ children }: { children: ReactNode }) {
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>(detectUILanguage);

  useEffect(() => {
    try {
      localStorage.setItem('uiLanguage', currentLanguage);
    } catch {
      // Silently fail if localStorage is not available
    }
  }, [currentLanguage]);

  const changeLanguage = useCallback((lang: SupportedLanguage) => {
    setCurrentLanguage(lang);
  }, []);

  const value: TranslationContextValue = {
    t: translations[currentLanguage],
    currentLanguage,
    changeLanguage,
    isCJKUI: ['zh-CN', 'zh-TW', 'ja', 'ko'].includes(currentLanguage),
    isChineseUI: currentLanguage === 'zh-CN' || currentLanguage === 'zh-TW',
  };

  return createElement(TranslationContext.Provider, { value }, children);
}

export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) {
    // Fallback for components outside Provider (e.g. dictation panel)
    const lang = detectUILanguage();
    return {
      t: translations[lang],
      currentLanguage: lang,
      changeLanguage: () => {},
      isCJKUI: ['zh-CN', 'zh-TW', 'ja', 'ko'].includes(lang),
      isChineseUI: lang === 'zh-CN' || lang === 'zh-TW',
    };
  }
  return ctx;
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, Language } from '../lib/translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations['ru']) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('slotis_language');
      if (saved === 'ru' || saved === 'en') {
        return saved;
      }
    } catch (e) {
      // Ignored
    }
    // Detect browser language or default to 'ru'
    if (typeof navigator !== 'undefined') {
      const lang = navigator.language || (navigator as any).userLanguage;
      if (lang && lang.toLowerCase().startsWith('en')) {
        return 'en';
      }
    }
    return 'ru';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('slotis_language', lang);
    } catch (e) {
      // Ignored
    }
  };

  const t = (key: keyof typeof translations['ru']): string => {
    const dict = translations[language] || translations['ru'];
    return dict[key] || translations['ru'][key] || String(key);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

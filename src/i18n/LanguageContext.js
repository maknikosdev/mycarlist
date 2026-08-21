import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translate } from './translations';

const LanguageContext = createContext();
const STORAGE_KEY = '@mycarlist/language';

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('el');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved === 'el' || saved === 'en') setLanguageState(saved);
      } catch (e) {}
      setReady(true);
    })();
  }, []);

  const setLanguage = useCallback(async (lang) => {
    setLanguageState(lang);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'el' ? 'en' : 'el');
  }, [language, setLanguage]);

  const t = useCallback((path, params) => translate(language, path, params), [language]);

  if (!ready) return null;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

'use client';

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { type Language, languageConfig, defaultLanguage } from '@/i18n/config';

type LanguageContextType = {
    language: Language;
    dir: 'ltr' | 'rtl';
    setLanguage: (lang: Language) => void;
    toggleLanguage: () => void;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguageState] = useState<Language>(defaultLanguage);
    const [mounted, setMounted] = useState(false);

    const dir = languageConfig[language].dir;

    // اعمال dir به html
    useEffect(() => {
        document.documentElement.dir = dir;
        document.documentElement.lang = language;
    }, [dir, language]);

    // خوندن زبان از localStorage یا کوکی
    useEffect(() => {
        setMounted(true);

        const storedLang = localStorage.getItem('language') as Language | null;
        if (storedLang && (storedLang === 'en' || storedLang === 'fa')) {
            setLanguageState(storedLang);
        }
    }, []);

    const setLanguage = useCallback((lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem('language', lang);
        document.cookie = `language=${lang};path=/;max-age=31536000;SameSite=Lax`;
    }, []);

    const toggleLanguage = useCallback(() => {
        setLanguage(language === 'en' ? 'fa' : 'en');
    }, [language, setLanguage]);

    return (
        <LanguageContext.Provider value={{ language, dir, setLanguage, toggleLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
}
'use client';

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { type Language, locales } from '@/i18n/config';

type LanguageContextType = {
    language: Language;
    dir: 'ltr' | 'rtl';
    locale: typeof locales[Language];
    setLanguage: (lang: Language) => void;
    toggleLanguage: () => void;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({
                                     children,
                                     initialLanguage = 'en'
                                 }: {
    children: ReactNode;
    initialLanguage?: Language;
}) {
    const [language, setLanguageState] = useState<Language>(initialLanguage);
    const [mounted, setMounted] = useState(false);

    const dir = locales[language].dir;
    const locale = locales[language];

    // اعمال dir به html
    useEffect(() => {
        document.documentElement.dir = dir;
        document.documentElement.lang = language;
    }, [dir, language]);

    // خواندن زبان از localStorage
    useEffect(() => {
        setMounted(true);

        // اگه زبان از کوکی/SSR گرفته شده، از localStorage استفاده نکن
        // چون ممکنه کاربر قبلاً زبان دیگه‌ای انتخاب کرده باشه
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
        <LanguageContext.Provider value={{ language, dir, locale, setLanguage, toggleLanguage }}>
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
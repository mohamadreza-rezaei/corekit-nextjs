'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { languages } from '@/i18n/config';

export function LanguageToggle() {
    const { language, toggleLanguage } = useLanguage();

    const currentLang = languages.find(l => l.code === language);
    const nextLang = languages.find(l => l.code !== language);

    return (
        <button
            onClick={toggleLanguage}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
            aria-label={`Switch to ${nextLang?.nativeName}`}
            title={nextLang?.nativeName}
        >
            <span className="text-lg">{currentLang?.flag}</span>
            <span className="text-sm font-medium">{currentLang?.code.toUpperCase()}</span>
        </button>
    );
}
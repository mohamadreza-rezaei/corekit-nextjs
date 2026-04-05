'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { getTranslation } from '@/utils/translations';

export default function HomePage() {
    const { language } = useLanguage();
    const t = (key: string) => getTranslation(language, key);

    return (
        <div className="space-y-4">
            <h2 className="text-3xl font-bold">{t('home.welcome')}</h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
                {t('home.description')}
            </p>
        </div>
    );
}
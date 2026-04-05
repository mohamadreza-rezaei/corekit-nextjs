'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { getTranslation } from '@/utils/translations';

export function Footer() {
    const { language } = useLanguage();
    const t = (key: string) => getTranslation(language, key);

    const currentYear = new Date().getFullYear();

    return (
        <footer className="border-t dark:border-gray-800 mt-auto">
            <div className="container mx-auto px-4 py-6">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        © {currentYear} {t('common.appName')}. {t('footer.rights')}
                    </p>

                    <div className="flex items-center gap-4">
                        <SocialLink href="#" label={t('footer.github')} />
                        <SocialLink href="#" label={t('footer.twitter')} />
                        <SocialLink href="#" label={t('footer.linkedin')} />
                    </div>
                </div>
            </div>
        </footer>
    );
}

function SocialLink({ href, label }: { href: string; label: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
            {label}
        </a>
    );
}
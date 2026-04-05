export type Language = 'en' | 'fa';

export const languages: { code: Language; name: string; dir: 'ltr' | 'rtl'; flag: string }[] = [
    { code: 'en', name: 'English', dir: 'ltr', flag: '🇬🇧' },
    { code: 'fa', name: 'فارسی', dir: 'rtl', flag: '🇮🇷' },
];

export const defaultLanguage: Language = 'en';

export const languageConfig = {
    en: { dir: 'ltr' as const, align: 'left' },
    fa: { dir: 'rtl' as const, align: 'right' },
};
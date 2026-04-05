// i18n/config.ts
export type Language = 'en' | 'fa';

export type Direction = 'ltr' | 'rtl';

export interface LocaleConfig {
    code: Language;
    name: string;
    nativeName: string;
    dir: Direction;
    flag: string;  // اضافه شد
    font: {
        family: string;
        variable: string;
        weights: number[];
    };
    currency: {
        code: string;
        symbol: string;
        position: 'before' | 'after';
    };
    dateFormat: string;
    numberFormat: {
        decimal: string;
        thousand: string;
    };
}

export const locales: Record<Language, LocaleConfig> = {
    en: {
        code: 'en',
        name: 'English',
        nativeName: 'English',
        dir: 'ltr',
        flag: '🇬🇧',
        font: {
            family: 'Inter',
            variable: '--font-inter',
            weights: [400, 500, 600, 700],
        },
        currency: {
            code: 'USD',
            symbol: '$',
            position: 'before',
        },
        dateFormat: 'MM/DD/YYYY',
        numberFormat: {
            decimal: '.',
            thousand: ',',
        },
    },
    fa: {
        code: 'fa',
        name: 'Persian',
        nativeName: 'فارسی',
        dir: 'rtl',
        flag: '🇮🇷',
        font: {
            family: 'Vazirmatn',
            variable: '--font-vazirmatn',
            weights: [400, 500, 600, 700],
        },
        currency: {
            code: 'IRR',
            symbol: '﷼',
            position: 'after',
        },
        dateFormat: 'YYYY/MM/DD',
        numberFormat: {
            decimal: '٫',
            thousand: '٬',
        },
    },
};

// اضافه کردن export languages برای سازگاری با کد قبلی
export const languages = Object.values(locales);

export const defaultLanguage: Language = 'en';
export const defaultLocale = locales[defaultLanguage];
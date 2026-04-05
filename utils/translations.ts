import en from '@/i18n/locales/en.json';
import fa from '@/i18n/locales/fa.json';
import type { Language } from '@/i18n/config';

const translations: Record<Language, typeof en> = {
    en,
    fa,
};

type NestedKeyOf<T> = T extends object
    ? { [K in keyof T]: K extends string
        ? T[K] extends object
            ? `${K}.${NestedKeyOf<T[K]>}`
            : K
        : never
    }[keyof T]
    : never;

export type TranslationKey = NestedKeyOf<typeof en>;

export function getTranslation(lang: Language, key: string): string {
    const keys = key.split('.');
    let value: unknown = translations[lang];

    for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
            value = (value as Record<string, unknown>)[k];
        } else {
            return key; // اگه ترجمه پیدا نشد، کلید رو برگردون
        }
    }

    return typeof value === 'string' ? value : key;
}

// هوک برای استفاده در کامپوننت‌ها
export function useTranslation(lang: Language) {
    return {
        t: (key: string) => getTranslation(lang, key),
    };
}
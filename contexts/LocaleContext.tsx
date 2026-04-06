'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { locales, type LocaleConfig } from '@/i18n/config';
import { useLanguage } from './LanguageContext';

type LocaleContextType = {
    locale: LocaleConfig;
    formatCurrency: (amount: number) => string;
    formatNumber: (num: number, decimals?: number) => string;
    formatDate: (date: Date | string | number) => string;
};

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export function LocaleProvider({ children }: { children: ReactNode }) {
    const { language } = useLanguage();

    const locale = locales[language];

    const formatCurrency = (amount: number): string => {
        const { symbol, position } = locale.currency;
        const { decimal, thousand } = locale.numberFormat;

        // تبدیل به string با اعشار مناسب
        const fixed = amount.toFixed(2);
        const [integerPart, decimalPart] = fixed.split('.');

        // فرمت هزارگان
        const formatted = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousand);

        const result = `${formatted}${decimal}${decimalPart}`;

        if (position === 'before') {
            return `${symbol}${result}`;
        }
        return `${result} ${symbol}`;
    };

    const formatNumber = (num: number, decimals: number = 0): string => {
        const { decimal, thousand } = locale.numberFormat;

        // استفاده از toFixed برای حفظ اعشار
        const fixed = num.toFixed(decimals);
        const [integerPart, decimalPart] = fixed.split('.');

        // فرمت هزارگان با regex
        const formatted = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousand);

        return decimals > 0 ? `${formatted}${decimal}${decimalPart}` : formatted;
    };

    const formatDate = (date: Date | string | number): string => {
        const d = new Date(date);
        const format = locale.dateFormat;

        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();

        return format
            .replace('YYYY', String(year))
            .replace('MM', month)
            .replace('DD', day);
    };

    const value = useMemo(() => ({
        locale,
        formatCurrency,
        formatNumber,
        formatDate,
    }), [language]);

    return (
        <LocaleContext.Provider value={value}>
            {children}
        </LocaleContext.Provider>
    );
}

export function useLocale() {
    const context = useContext(LocaleContext);
    if (!context) {
        throw new Error('useLocale must be used within a LocaleProvider');
    }
    return context;
}
// tests/hooks/useLocale.test.tsx
import { renderHook } from '@testing-library/react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { LocaleProvider, useLocale } from '@/contexts/LocaleContext';
import { describe, it, expect } from 'vitest';

describe('LocaleContext', () => {
    describe('formatCurrency', () => {
        it('should format USD with $ before amount for English', () => {
            const { result } = renderHook(() => useLocale(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="en">
                        <LocaleProvider>{children}</LocaleProvider>
                    </LanguageProvider>
                ),
            });

            expect(result.current.formatCurrency(1000)).toBe('$1,000.00');
            expect(result.current.formatCurrency(1000.50)).toBe('$1,000.50');
        });

        it('should format IRR with ﷼ after amount for Persian', () => {
            const { result } = renderHook(() => useLocale(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="fa">
                        <LocaleProvider>{children}</LocaleProvider>
                    </LanguageProvider>
                ),
            });

            // رفتار درست - نمایش ۲ رقم اعشار برای پول
            expect(result.current.formatCurrency(1000)).toBe('1٬000٫00 ﷼');
        });
    });

    describe('formatNumber', () => {
        it('should format English numbers with . decimal', () => {
            const { result } = renderHook(() => useLocale(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="en">
                        <LocaleProvider>{children}</LocaleProvider>
                    </LanguageProvider>
                ),
            });

            expect(result.current.formatNumber(1234.56, 2)).toBe('1,234.56');
        });

        it('should format Persian numbers with ٫ decimal', () => {
            const { result } = renderHook(() => useLocale(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="fa">
                        <LocaleProvider>{children}</LocaleProvider>
                    </LanguageProvider>
                ),
            });

            // از thousand separator فارسی استفاده کن
            expect(result.current.formatNumber(1234.56, 2)).toBe('1٬234٫56');
        });
    });

    describe('formatDate', () => {
        it('should format date in MM/DD/YYYY for English', () => {
            const { result } = renderHook(() => useLocale(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="en">
                        <LocaleProvider>{children}</LocaleProvider>
                    </LanguageProvider>
                ),
            });

            expect(result.current.formatDate('2024-01-15')).toBe('01/15/2024');
        });

        it('should format date in YYYY/MM/DD for Persian', () => {
            const { result } = renderHook(() => useLocale(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="fa">
                        <LocaleProvider>{children}</LocaleProvider>
                    </LanguageProvider>
                ),
            });

            expect(result.current.formatDate('2024-01-15')).toBe('2024/01/15');
        });
    });

    describe('locale config', () => {
        it('should return correct locale object for English', () => {
            const { result } = renderHook(() => useLocale(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="en">
                        <LocaleProvider>{children}</LocaleProvider>
                    </LanguageProvider>
                ),
            });

            expect(result.current.locale.code).toBe('en');
            expect(result.current.locale.font.family).toBe('Inter');
            expect(result.current.locale.currency.symbol).toBe('$');
        });

        it('should return correct locale object for Persian', () => {
            const { result } = renderHook(() => useLocale(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="fa">
                        <LocaleProvider>{children}</LocaleProvider>
                    </LanguageProvider>
                ),
            });

            expect(result.current.locale.code).toBe('fa');
            expect(result.current.locale.font.family).toBe('Vazirmatn');
            expect(result.current.locale.currency.symbol).toBe('﷼');
        });
    });
});
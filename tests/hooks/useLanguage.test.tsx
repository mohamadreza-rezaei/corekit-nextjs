// tests/hooks/useLanguage.test.tsx
import { renderHook, act, waitFor } from '@testing-library/react';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('LanguageContext', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
        <LanguageProvider initialLanguage="en">{children}</LanguageProvider>
    );

    beforeEach(() => {
        localStorage.clear();
        document.documentElement.dir = 'ltr';
        document.documentElement.lang = 'en';
    });

    describe('initialization', () => {
        it('should initialize with initialLanguage when provided', () => {
            const { result } = renderHook(() => useLanguage(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="fa">{children}</LanguageProvider>
                ),
            });

            expect(result.current.language).toBe('fa');
        });

        it('should default to English when no initialLanguage provided', () => {
            const { result } = renderHook(() => useLanguage(), {
                wrapper: ({ children }) => (
                    <LanguageProvider>{children}</LanguageProvider>
                ),
            });

            expect(result.current.language).toBe('en');
        });

        it('should read language from localStorage on mount', () => {
            localStorage.setItem('language', 'fa');

            const { result } = renderHook(() => useLanguage(), { wrapper });

            expect(result.current.language).toBe('fa');
        });
    });

    describe('direction', () => {
        it('should return ltr for English', () => {
            const { result } = renderHook(() => useLanguage(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="en">{children}</LanguageProvider>
                ),
            });

            expect(result.current.dir).toBe('ltr');
        });

        it('should return rtl for Persian', () => {
            const { result } = renderHook(() => useLanguage(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="fa">{children}</LanguageProvider>
                ),
            });

            expect(result.current.dir).toBe('rtl');
        });

        it('should set dir attribute on html element', async () => {
            const { result } = renderHook(() => useLanguage(), { wrapper });

            act(() => {
                result.current.setLanguage('fa');
            });

            await waitFor(() => {
                expect(document.documentElement.dir).toBe('rtl');
            });
        });

        it('should set lang attribute on html element', async () => {
            const { result } = renderHook(() => useLanguage(), { wrapper });

            act(() => {
                result.current.setLanguage('fa');
            });

            await waitFor(() => {
                expect(document.documentElement.lang).toBe('fa');
            });
        });
    });

    describe('toggleLanguage', () => {
        it('should toggle from en to fa', async () => {
            const { result } = renderHook(() => useLanguage(), { wrapper });

            act(() => {
                result.current.toggleLanguage();
            });

            await waitFor(() => {
                expect(result.current.language).toBe('fa');
            });
        });

        it('should toggle from fa to en', async () => {
            const { result } = renderHook(() => useLanguage(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="fa">{children}</LanguageProvider>
                ),
            });

            act(() => {
                result.current.toggleLanguage();
            });

            await waitFor(() => {
                expect(result.current.language).toBe('en');
            });
        });

        it('should persist language to localStorage', async () => {
            const { result } = renderHook(() => useLanguage(), { wrapper });

            act(() => {
                result.current.toggleLanguage();
            });

            await waitFor(() => {
                expect(localStorage.getItem('language')).toBe('fa');
            });
        });

        it('should set cookie when language changes', async () => {
            const { result } = renderHook(() => useLanguage(), { wrapper });

            act(() => {
                result.current.setLanguage('fa');
            });

            await waitFor(() => {
                expect(document.cookie).toContain('language=fa');
            });
        });
    });

    describe('locale', () => {
        it('should return correct locale for English', () => {
            const { result } = renderHook(() => useLanguage(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="en">{children}</LanguageProvider>
                ),
            });

            expect(result.current.locale.code).toBe('en');
            expect(result.current.locale.dir).toBe('ltr');
            expect(result.current.locale.currency.code).toBe('USD');
        });

        it('should return correct locale for Persian', () => {
            const { result } = renderHook(() => useLanguage(), {
                wrapper: ({ children }) => (
                    <LanguageProvider initialLanguage="fa">{children}</LanguageProvider>
                ),
            });

            expect(result.current.locale.code).toBe('fa');
            expect(result.current.locale.dir).toBe('rtl');
            expect(result.current.locale.currency.code).toBe('IRR');
        });
    });
});
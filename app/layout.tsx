import type { Metadata } from 'next';
import { Inter, Vazirmatn } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { LocaleProvider } from '@/contexts/LocaleContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { getThemeFromCookie, getLanguageFromCookie } from '@/utils/cookies';
import { locales } from '@/i18n/config';
import {Providers} from "@/app/providers";
import {AuthProvider} from "@/contexts/AuthContext";

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
});

const vazirmatn = Vazirmatn({
    subsets: ['arabic', 'latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-vazirmatn',
});

export const metadata: Metadata = {
    title: 'CoreKit Next.js',
    description: 'Next.js Template for CoreKit',
};

export default async function RootLayout({
                                             children,
                                         }: {
    children: React.ReactNode;
}) {
    const theme = await getThemeFromCookie();
    const language = await getLanguageFromCookie();
    const locale = locales[language];

    return (
        <html
            lang={language}
            dir={language === 'fa' ? 'rtl' : 'ltr'}
            suppressHydrationWarning
        >
        <body
            className={`
          ${language === 'fa' ? vazirmatn.variable : inter.variable}
          bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100
        `}
            style={{
                fontFamily: language === 'fa'
                    ? 'var(--font-vazirmatn), sans-serif'
                    : 'var(--font-inter), sans-serif',
            }}
        >
        <ThemeProvider initialTheme={theme}>
            <LanguageProvider initialLanguage={language}>
                <LocaleProvider>
                    <AuthProvider>
                        <MainLayout>
                            <Providers>
                                {children}
                            </Providers>
                        </MainLayout>
                    </AuthProvider>
                </LocaleProvider>
            </LanguageProvider>
        </ThemeProvider>
        </body>
        </html>
    );
}
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { getThemeFromCookie, getLanguageFromCookie } from '@/utils/cookies';

const inter = Inter({ subsets: ['latin'] });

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

    return (
        <html lang={language} dir={language === 'fa' ? 'rtl' : 'ltr'} suppressHydrationWarning>
        <body className={`${inter.className} bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100`}>
        <ThemeProvider initialTheme={theme}>
            <LanguageProvider initialLanguage={language}>
                <MainLayout>
                    {children}
                </MainLayout>
            </LanguageProvider>
        </ThemeProvider>
        </body>
        </html>
    );
}
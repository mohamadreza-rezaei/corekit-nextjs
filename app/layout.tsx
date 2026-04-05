// app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { getTranslation } from '@/utils/translations';
import { defaultLanguage } from '@/i18n/config';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'CoreKit Next.js',
    description: 'Next.js Template for CoreKit',
};

// تابع برای گرفتن تم از کوکی در سمت سرور
function getInitialTheme(): 'light' | 'dark' {
  // این در سمت سرور اجرا میشه
  // میتونی از cookies() نکست هم استفاده کنی
  return 'light'; // پیش‌فرض
}

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    const initialTheme = getInitialTheme();
    const t = (key: string) => getTranslation(defaultLanguage, key);

    return (
        <html lang={defaultLanguage} dir="ltr" suppressHydrationWarning>
        <body className={`${inter.className} bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100`}>
        <ThemeProvider initialTheme={initialTheme}>
            <LanguageProvider>
                <div className="min-h-screen">
                    <header className="border-b dark:border-gray-800">
                        <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
                            <h1 className="text-xl font-bold">{t('common.appName')}</h1>
                            <div className="flex items-center gap-2">
                                <LanguageToggle />
                                <ThemeToggle />
                            </div>
                        </nav>
                    </header>

                    <main className="container mx-auto px-4 py-8">
                        {children}
                    </main>
                </div>
            </LanguageProvider>
        </ThemeProvider>
        </body>
        </html>
    );
}
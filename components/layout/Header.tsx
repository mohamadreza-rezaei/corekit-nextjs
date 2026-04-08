'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { useLanguage } from '@/contexts/LanguageContext';
import { getTranslation } from '@/utils/translations';

export function Header() {
    const { language } = useLanguage();
    const { isAuthenticated, logout, user } = useAuth();
    const t = (key: string) => getTranslation(language, key);

    const handleLogout = async () => {
        await logout();
    };

    return (
        <header className="border-b dark:border-gray-800">
            <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold">{t('common.appName')}</h1>

                <div className="flex items-center gap-4">
                    <NavLinks language={language} />

                    <div className="flex items-center gap-2">
                        <LanguageToggle />
                        <ThemeToggle />

                        {isAuthenticated ? (
                            <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-300">
                  {user?.mobile}
                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleLogout}
                                >
                                    {t('auth.logout')}
                                </Button>
                            </div>
                        ) : (
                            <Link href="/login">
                                <Button size="sm">
                                    {t('auth.login.submit')}
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    );
}

function NavLinks({ language }: { language: 'en' | 'fa' }) {
    const t = (key: string) => getTranslation(language, key);

    const links = [
        { href: '/', label: t('common.home') },
        { href: '/about', label: t('common.about') },
        { href: '/contact', label: t('common.contact') },
    ];

    return (
        <ul className="flex items-center gap-4">
            {links.map((link) => (
                <li key={link.href}>
                    <Link
                        href={link.href}
                        className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                        {link.label}
                    </Link>
                </li>
            ))}
        </ul>
    );
}
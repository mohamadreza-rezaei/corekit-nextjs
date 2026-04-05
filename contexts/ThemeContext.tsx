'use client';

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';

type Theme = 'light' | 'dark';
type ThemeContextType = {
    theme: Theme;
    toggleTheme: () => void;
    setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children, initialTheme = 'light' }: {
    children: ReactNode;
    initialTheme?: Theme;
}) {
    const [theme, setThemeState] = useState<Theme>(initialTheme);
    const [mounted, setMounted] = useState(false);

    // فقط در کلاینت اجرا بشه
    useEffect(() => {
        setMounted(true);

        // از کوکی بخون (اگه قبلاً ست شده باشه)
        const cookieTheme = document.cookie
            .match(/theme=(light|dark)/)?.[1] as Theme | undefined;

        if (cookieTheme) {
            setThemeState(cookieTheme);
        } else {
            // از localStorage بخون
            const stored = localStorage.getItem('theme') as Theme | null;
            if (stored) {
                setThemeState(stored);
            } else {
                // از سیستم بگیر
                const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
                    ? 'dark'
                    : 'light';
                setThemeState(systemTheme);
            }
        }
    }, []);

    // اعمال تم روی DOM
    useEffect(() => {
        if (!mounted) return;

        const root = document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(theme);
    }, [theme, mounted]);

    const setTheme = useCallback((newTheme: Theme) => {
        setThemeState(newTheme);

        // ذخیره در localStorage
        localStorage.setItem('theme', newTheme);

        // ست کردن کوکی (برای SSR بعدی)
        document.cookie = `theme=${newTheme};path=/;max-age=31536000;SameSite=Lax`;
    }, []);

    const toggleTheme = useCallback(() => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
    }, [theme, setTheme]);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
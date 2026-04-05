import { cookies } from 'next/headers';

/**
 * خواندن کوکی در سمت سرور (Next.js 16+)
 */
export async function getCookieValue(name: string): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(name)?.value;
}

/**
 * خواندن تم از کوکی (سمت سرور)
 */
export async function getThemeFromCookie(): Promise<'light' | 'dark'> {
    const theme = await getCookieValue('theme');
    return theme === 'dark' ? 'dark' : 'light';
}

/**
 * خواندن زبان از کوکی (سمت سرور)
 */
export async function getLanguageFromCookie(): Promise<'en' | 'fa'> {
    const lang = await getCookieValue('language');
    return lang === 'fa' ? 'fa' : 'en';
}
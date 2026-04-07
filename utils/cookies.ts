import { cookies } from 'next/headers';

export async function getCookieValue(name: string): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(name)?.value;
}

export async function getThemeFromCookie(): Promise<'light' | 'dark'> {
    const theme = await getCookieValue('theme');
    return theme === 'dark' ? 'dark' : 'light';
}

export async function getLanguageFromCookie(): Promise<'en' | 'fa'> {
    const lang = await getCookieValue('language');
    return lang === 'fa' ? 'fa' : 'en';
}
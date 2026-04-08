import { http, HttpResponse, delay } from 'msw';
import { endpoints } from '@/lib/api/endpoints';

export const handlers = [
    http.post(endpoints.auth.login, async ({ request }) => {
        await delay(500);

        const body = await request.json() as { mobile: string; password: string };
        const { mobile, password } = body;

        if (mobile === '09121234567' && password === 'password123') {
            return HttpResponse.json({
                data: {
                    user: {
                        id: 1,
                        mobile: '09121234567',
                        name: 'کاربر تست',
                    },
                    tokens: {
                        access_token: 'mock-access-token-xxx',
                        refresh_token: 'mock-refresh-token-xxx',
                        expires_in: 3600,
                    },
                },
                message: 'لاگین موفق',
                success: true,
            });
        }

        return HttpResponse.json(
            {
                message: 'شماره موبایل یا پسورد اشتباه است',
                errors: {
                    mobile: ['شماره موبایل یا پسورد اشتباه است'],
                },
            },
            { status: 401 }
        );
    }),

    http.post(endpoints.auth.register, async ({ request }) => {
        await delay(500);

        const body = await request.json() as { mobile: string; password: string };
        const { mobile, password } = body;

        if (mobile === '09121234567') {
            return HttpResponse.json(
                {
                    message: 'این شماره موبایل قبلا ثبت شده است',
                    errors: {
                        mobile: ['این شماره موبایل قبلا ثبت شده است'],
                    },
                },
                { status: 422 }
            );
        }

        return HttpResponse.json({
            data: {
                user: {
                    id: 2,
                    mobile,
                    name: '',
                },
                tokens: {
                    access_token: 'mock-access-token-new',
                    refresh_token: 'mock-refresh-token-new',
                    expires_in: 3600,
                },
            },
            message: 'ثبت‌نام موفق',
            success: true,
        });
    }),

    http.post(endpoints.auth.logout, async () => {
        await delay(300);

        return HttpResponse.json({
            message: 'خروج موفق',
            success: true,
        });
    }),

    http.get(endpoints.auth.me, async ({ request }) => {
        await delay(300);

        const authHeader = request.headers.get('authorization');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return HttpResponse.json(
                { message: 'Unauthorized' },
                { status: 401 }
            );
        }

        return HttpResponse.json({
            data: {
                id: 1,
                mobile: '09121234567',
                name: 'کاربر تست',
            },
            success: true,
        });
    }),
];
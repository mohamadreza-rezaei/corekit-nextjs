import { http, HttpResponse } from 'msw';
import { endpoints } from '@/lib/api/endpoints';

// Mock OTP token storage
let mockOtpToken: string | null = null;
let mockOtpMobile: string | null = null;
let mockOtpExpiry: number | null = null;
let mockOtpAttempts = 0;

export const handlers = [
    // ارسال کد OTP
    http.post(endpoints.auth.sendOtp, async ({ request }) => {
        await delay(500);

        const body = await request.json() as { mobile: string };
        const { mobile } = body;

        // اعتبارسنجی فرمت موبایل
        if (!/^09\d{9}$/.test(mobile)) {
            return HttpResponse.json(
                { message: 'mobile_invalid' },
                { status: 422 }
            );
        }

        // چک کردن cooldown
        if (mockOtpExpiry && Date.now() < mockOtpExpiry) {
            const remaining = Math.ceil((mockOtpExpiry - Date.now()) / 1000);
            return HttpResponse.json(
                { message: 'otp_wait', errors: { seconds: remaining } },
                { status: 429 }
            );
        }

        // ساخت توکن موقت
        mockOtpToken = generateToken(60);
        mockOtpMobile = mobile;
        mockOtpExpiry = Date.now() + 60000; // ۶۰ ثانیه
        mockOtpAttempts = 0;

        return HttpResponse.json({
            data: {
                token: mockOtpToken,
            },
            message: 'Verification code sent successfully',
            success: true,
        });
    }),

    // تایید کد OTP
    http.post(endpoints.auth.verifyOtp, async ({ request }) => {
        await delay(500);

        const body = await request.json() as { mobile: string; token: string; otp: string };
        const { mobile, token, otp } = body;

        // چک کردن توکن
        if (!mockOtpToken || token !== mockOtpToken) {
            return HttpResponse.json(
                { message: 'otp_invalid' },
                { status: 422 }
            );
        }

        // چک کردن انقضا
        if (mockOtpExpiry && Date.now() > mockOtpExpiry) {
            return HttpResponse.json(
                { message: 'otp_expired' },
                { status: 422 }
            );
        }

        // چک کردن شماره موبایل
        if (mobile !== mockOtpMobile) {
            return HttpResponse.json(
                { message: 'otp_invalid' },
                { status: 422 }
            );
        }

        // چک کردن تعداد تلاش
        mockOtpAttempts++;
        if (mockOtpAttempts > 5) {
            return HttpResponse.json(
                { message: 'otp_max_attempts' },
                { status: 429 }
            );
        }

        // کد صحیح: 1234 (برای تست)
        if (otp !== '1234') {
            return HttpResponse.json(
                { message: 'otp_invalid' },
                { status: 422 }
            );
        }

        // پاک کردن OTP
        mockOtpToken = null;
        mockOtpMobile = null;
        mockOtpExpiry = null;
        mockOtpAttempts = 0;

        return HttpResponse.json({
            data: {
                user: {
                    id: 1,
                    name: 'کاربر تست',
                    email: 'test@example.com',
                    mobile: mobile,
                    created_at: '2024-01-01',
                    updated_at: '2024-01-01',
                },
                token: 'mock-sanctum-token-' + generateToken(20),
            },
            message: 'Login successful',
            success: true,
        });
    }),

    // لاگین با پسورد (اختیاری)
    http.post(endpoints.auth.login, async ({ request }) => {
        await delay(500);

        const body = await request.json() as { mobile: string; password: string };
        const { mobile, password } = body;

        if (mobile === '09121234567' && password === 'password123') {
            return HttpResponse.json({
                data: {
                    user: {
                        id: 1,
                        name: 'کاربر تست',
                        email: 'test@example.com',
                        mobile: '09121234567',
                        created_at: '2024-01-01',
                        updated_at: '2024-01-01',
                    },
                    token: 'mock-sanctum-token-' + generateToken(20),
                },
                message: 'Login successful',
                success: true,
            });
        }

        return HttpResponse.json(
            { message: 'login_failed' },
            { status: 401 }
        );
    }),

    // ثبت‌نام
    http.post(endpoints.auth.register, async ({ request }) => {
        await delay(500);

        const body = await request.json() as { mobile: string; password: string };
        const { mobile } = body;

        if (mobile === '09121234567') {
            return HttpResponse.json(
                { message: 'mobile_already_exists' },
                { status: 422 }
            );
        }

        return HttpResponse.json({
            data: {
                user: {
                    id: 2,
                    name: '',
                    email: '',
                    mobile: mobile,
                    created_at: '2024-01-01',
                    updated_at: '2024-01-01',
                },
                token: 'mock-sanctum-token-' + generateToken(20),
            },
            message: 'Registration successful',
            success: true,
        });
    }),

    // خروج
    http.post(endpoints.auth.logout, async () => {
        await delay(300);

        return HttpResponse.json({
            message: 'Logout successful',
            success: true,
        });
    }),

    // دریافت اطلاعات کاربر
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
                name: 'کاربر تست',
                email: 'test@example.com',
                mobile: '09121234567',
                created_at: '2024-01-01',
                updated_at: '2024-01-01',
            },
            success: true,
        });
    }),
];

// Helper function
function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function generateToken(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}
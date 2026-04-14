// src/lib/api/endpoints.ts

// ✅ جدید: export کردن API_BASE_URL
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const endpoints = {
    auth: {
        // ✅ جدید: احراز هویت با OTP
        sendOtp: `${API_BASE_URL}/auth/send-otp`,
        verifyOtp: `${API_BASE_URL}/auth/verify-otp`,

        // ✅ جدید: لاگین با پسورد (اختیاری)
        login: `${API_BASE_URL}/auth/login`,
        register: `${API_BASE_URL}/auth/register`,

        logout: `${API_BASE_URL}/auth/logout`,
        refresh: `${API_BASE_URL}/auth/refresh`,
        me: `${API_BASE_URL}/auth/me`,
    },

    users: {
        list: `${API_BASE_URL}/users`,
        show: (id: number) => `${API_BASE_URL}/users/${id}`,
        update: (id: number) => `${API_BASE_URL}/users/${id}`,
        delete: (id: number) => `${API_BASE_URL}/users/${id}`,
    },
} as const;

// ✅ جدید: لیست endpoints عمومی (برای bypass کردن interceptor)
export const publicEndpoints = [
    endpoints.auth.sendOtp,
    endpoints.auth.verifyOtp,
    endpoints.auth.login,
    endpoints.auth.register,
] as const;

// ✅ جدید: helper برای چک کردن endpoint عمومی
export function isPublicEndpoint(url: string): boolean {
    return publicEndpoints.some(endpoint => url.includes(endpoint));
}
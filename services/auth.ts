// src/services/auth.ts

import { apiClient } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import type { AuthTokens, User, ApiResponse } from '@/lib/api/types';

/**
 * داده‌های لاگین
 */
export interface LoginCredentials {
    email: string;
    password: string;
}

/**
 * داده‌های رجیستر
 */
export interface RegisterData {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

/**
 * پاسخ لاگین
 */
export interface LoginResponse {
    user: User;
    tokens: AuthTokens;
}

/**
 * سرویس احراز هویت - الگوی Service Pattern
 */
class AuthService {
    /**
     * لاگین کاربر
     */
    async login(credentials: LoginCredentials): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>(endpoints.auth.login, credentials);

        // ذخیره توکن‌ها
        apiClient.setTokens(
            response.data.tokens.access_token,
            response.data.tokens.refresh_token
        );

        return response.data;
    }

    /**
     * رجیستر کاربر جدید
     */
    async register(data: RegisterData): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>(endpoints.auth.register, data);

        // ذخیره توکن‌ها
        apiClient.setTokens(
            response.data.tokens.access_token,
            response.data.tokens.refresh_token
        );

        return response.data;
    }

    /**
     * لاگ اوت کاربر
     */
    async logout(): Promise<void> {
        try {
            await apiClient.post(endpoints.auth.logout);
        } finally {
            apiClient.clearTokens();
        }
    }

    /**
     * دریافت اطلاعات کاربر جاری
     */
    async me(): Promise<User> {
        const response = await apiClient.get<User>(endpoints.auth.me);
        return response.data;
    }

    /**
     * رفرش توکن
     */
    async refreshToken(): Promise<AuthTokens> {
        const response = await apiClient.post<AuthTokens>(endpoints.auth.refresh);

        apiClient.setTokens(
            response.data.access_token,
            response.data.refresh_token
        );

        return response.data;
    }

    /**
     * تنظیم callback برای زمانی که کاربر لاگین نیست
     */
    onUnauthorized(callback: () => void): void {
        apiClient.setOnUnauthorized(callback);
    }
}

// Export instance آماده
export const authService = new AuthService();
import { apiClient } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import type {
    LoginResponse,
    User,
    ApiResponse,
    OtpSendResponse,
    OtpVerifyResponse,
    SendOtpRequest,
    VerifyOtpRequest,
    AuthTokens
} from '@/lib/api/types';

// ============================================
// Types
// ============================================

export interface OtpLoginCredentials {
    mobile: string;
}

export interface RegisterData {
    name: string;
    mobile: string;
    password: string;
    password_confirmation: string;
}

// ============================================
// Auth Service Class
// ============================================

class AuthService {
    /**
     * مرحله ۱: ارسال کد OTP به شماره موبایل
     * @param mobile - شماره موبایل ۱۱ رقمی
     * @returns توکن موقت برای مرحله بعد
     */
    async sendOtp(mobile: string): Promise<OtpSendResponse> {
        const response = await apiClient.post<OtpSendResponse>(
            endpoints.auth.sendOtp,
            { mobile } as SendOtpRequest
        );
        return response.data;
    }

    /**
     * مرحله ۲: تایید کد OTP و لاگین
     * @param mobile - شماره موبایل
     * @param otp - کد ۴ رقمی
     * @param token - توکن موقت از مرحله قبل
     * @returns اطلاعات کاربر و توکن اصلی
     */
    async verifyOtp(mobile: string, otp: string, token: string): Promise<OtpVerifyResponse> {
        const response = await apiClient.post<OtpVerifyResponse>(
            endpoints.auth.verifyOtp,
            { mobile, otp, token } as VerifyOtpRequest
        );

        // ذخیره توکن اصلی در client
        apiClient.setTokens(response.data.token);

        return response.data;
    }

    /**
     * لاگین با پسورد (اختیاری - اگه بعداً نیاز شد)
     */
    async loginWithPassword(mobile: string, password: string): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>(endpoints.auth.login, {
            mobile,
            password,
        });

        apiClient.setTokens(response.data.token);
        return response.data;
    }

    /**
     * ثبت‌نام کاربر جدید
     */
    async register(data: RegisterData): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>(
            endpoints.auth.register,
            data
        );

        apiClient.setTokens(response.data.token);
        return response.data;
    }

    /**
     * خروج کاربر
     */
    async logout(): Promise<void> {
        try {
            await apiClient.post(endpoints.auth.logout);
        } catch (error) {
            console.error('Logout error:', error);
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
     * تنظیم callback برای زمانی که توکن منقضی میشه
     */
    onUnauthorized(callback: () => void): void {
        apiClient.setOnUnauthorized(callback);
    }
}

export const authService = new AuthService();
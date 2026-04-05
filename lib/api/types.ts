// src/lib/api/types.ts

/**
 * متدهای HTTP
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * هدرهای درخواست
 */
export interface RequestHeaders {
    [key: string]: string;
}

/**
 * بدنه درخواست
 */
export type RequestBody = Record<string, unknown> | FormData | null;

/**
 * تنظیمات درخواست
 */
export interface RequestConfig {
    method?: HttpMethod;
    headers?: RequestHeaders;
    body?: RequestBody;
    timeout?: number;
}

/**
 * پاسخ موفقیت‌آمیز API
 */
export interface ApiResponse<T> {
    data: T;
    message?: string;
    success: true;
}

/**
 * پاسخ خطای API
 */
export interface ApiErrorResponse {
    message: string;
    code?: string;
    errors?: Record<string, string[]>;
}

/**
 * ساختار paginated response
 */
export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

/**
 * تایپ توکن‌ها
 */
export interface AuthTokens {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
}

/**
 * تایپ کاربر
 */
export interface User {
    id: number;
    name: string;
    email: string;
    created_at: string;
    updated_at: string;
}
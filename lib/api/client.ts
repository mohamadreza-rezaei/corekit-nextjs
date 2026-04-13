
import { endpoints, publicEndpoints } from './endpoints';
import {
    ApiError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError,
    ValidationError,
    ServerError,
    NetworkError,
} from './errors';
import type { RequestConfig, ApiResponse, ApiErrorResponse } from './types';

class ApiClient {
    private baseUrl: string;
    private accessToken: string | null = null;
    private refreshToken: string | null = null;
    private onUnauthorized: (() => void) | null = null;

    constructor(baseUrl?: string) {
        // اگه baseUrl داده شده از اون استفاده کن، وگرنه از endpoints بگیر
        this.baseUrl = baseUrl || API_BASE_URL;
    }

    setTokens(accessToken: string, refreshToken?: string): void {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken || null;
    }

    clearTokens(): void {
        this.accessToken = null;
        this.refreshToken = null;
    }

    setOnUnauthorized(callback: () => void): void {
        this.onUnauthorized = callback;
    }

    private getDefaultHeaders(): HeadersInit {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };

        if (this.accessToken) {
            headers['Authorization'] = `Bearer ${this.accessToken}`;
        }

        return headers;
    }

    private buildUrl(endpoint: string, params?: Record<string, string | number>): string {
        let url = endpoint;

        // اگه endpoint کامل بفرسته (http/https) مستقیم برگردون
        if (endpoint.startsWith('http')) {
            url = endpoint;
        } else {
            // وگرنه baseUrl رو اضافه کن
            url = `${this.baseUrl}${endpoint}`;
        }

        if (params) {
            const searchParams = new URLSearchParams(
                Object.entries(params).map(([key, value]) => [key, String(value)])
            );
            url += `?${searchParams.toString()}`;
        }

        return url;
    }

    private handleError(status: number, data: ApiErrorResponse): ApiError {
        const message = data.message || 'An error occurred';

        switch (status) {
            case 401:
                return new UnauthorizedError(message);
            case 403:
                return new ForbiddenError(message);
            case 404:
                return new NotFoundError(message);
            case 422:
                return new ValidationError(message, data.errors);
            case 500:
            case 502:
            case 503:
                return new ServerError(message);
            default:
                return new ApiError(message, status, data.code, data.errors);
        }
    }

    async request<T>(
        endpoint: string,
        config: RequestConfig = {}
    ): Promise<ApiResponse<T>> {
        const { method = 'GET', headers = {}, body, timeout = 30000 } = config;

        const url = this.buildUrl(endpoint);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    ...this.getDefaultHeaders(),
                    ...headers,
                },
                body: body ? JSON.stringify(body) : undefined,
                signal: controller.signal,
                credentials: 'include', // برای ارسال کوکی
            });

            clearTimeout(timeoutId);

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401 && this.onUnauthorized) {
                    this.onUnauthorized();
                }
                throw this.handleError(response.status, data);
            }

            return {
                data: data as T,
                message: data.message,
                success: true,
            };
        } catch (error) {
            clearTimeout(timeoutId);

            if (error instanceof TypeError && error.message.includes('fetch')) {
                throw new NetworkError('Network error. Please check your connection.');
            }

            if (error instanceof ApiError) {
                throw error;
            }

            throw new ApiError(
                error instanceof Error ? error.message : 'Unknown error',
                0
            );
        }
    }

    async get<T>(endpoint: string, params?: Record<string, string | number>): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, { method: 'GET' });
    }

    async post<T>(endpoint: string, body?: RequestBody): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, { method: 'POST', body });
    }

    async put<T>(endpoint: string, body?: RequestBody): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, { method: 'PUT', body });
    }

    async patch<T>(endpoint: string, body?: RequestBody): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, { method: 'PATCH', body });
    }

    async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
        return this.request<T>(endpoint, { method: 'DELETE' });
    }
}

// ============================================
// Export
// ============================================

// ✅ جدید: اضافه کردن متغیر سراسری API_BASE_URL
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export { ApiClient };
export const apiClient = new ApiClient(API_BASE_URL);
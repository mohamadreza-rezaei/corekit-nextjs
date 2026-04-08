
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestHeaders {
    [key: string]: string;
}

export type RequestBody = Record<string, unknown> | FormData | null;

export interface RequestConfig {
    method?: HttpMethod;
    headers?: RequestHeaders;
    body?: RequestBody;
    timeout?: number;
}

export interface ApiResponse<T> {
    data: T;
    message?: string;
    success: true;
}

export interface ApiErrorResponse {
    message: string;
    code?: string;
    errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
}

export interface AuthTokens {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
}

export interface User {
    id: number;
    name: string;
    email: string;
    mobile: string;
    created_at: string;
    updated_at: string;
}
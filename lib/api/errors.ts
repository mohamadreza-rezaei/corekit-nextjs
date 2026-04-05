// src/lib/api/errors.ts

/**
 * خطای پایه API
 */
export class ApiError extends Error {
    constructor(
        message: string,
        public status: number,
        public code?: string,
        public data?: unknown
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

/**
 * خطای عدم احراز هویت (401)
 */
export class UnauthorizedError extends ApiError {
    constructor(message = 'Unauthorized') {
        super(message, 401, 'UNAUTHORIZED');
        this.name = 'UnauthorizedError';
    }
}

/**
 * خطای دسترسی ممنوع (403)
 */
export class ForbiddenError extends ApiError {
    constructor(message = 'Forbidden') {
        super(message, 403, 'FORBIDDEN');
        this.name = 'ForbiddenError';
    }
}

/**
 * خطای پیدا نشدن (404)
 */
export class NotFoundError extends ApiError {
    constructor(message = 'Resource not found') {
        super(message, 404, 'NOT_FOUND');
        this.name = 'NotFoundError';
    }
}

/**
 * خطای اعتبارسنجی (422)
 */
export class ValidationError extends ApiError {
    constructor(message: string, public errors?: Record<string, string[]>) {
        super(message, 422, 'VALIDATION_ERROR', errors);
        this.name = 'ValidationError';
    }
}

/**
 * خطای سرور (5xx)
 */
export class ServerError extends ApiError {
    constructor(message = 'Internal server error') {
        super(message, 500, 'SERVER_ERROR');
        this.name = 'ServerError';
    }
}

/**
 * خطای شبکه
 */
export class NetworkError extends Error {
    constructor(message = 'Network error') {
        super(message);
        this.name = 'NetworkError';
    }
}
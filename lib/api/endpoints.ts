
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const endpoints = {
    auth: {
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

export const publicEndpoints = [
    endpoints.auth.login,
    endpoints.auth.register,
] as const;
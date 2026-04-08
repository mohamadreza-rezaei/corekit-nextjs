
import { apiClient } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';
import type { AuthTokens, User, ApiResponse } from '@/lib/api/types';

export interface LoginCredentials {
    // email: string;
    mobile: string;
    password: string;
}

export interface RegisterData {
    // name: string;
    // email: string;
    mobile: string;
    password: string;
    password_confirmation: string;
}

export interface LoginResponse {
    user: User;
    tokens: AuthTokens;
}

class AuthService {
    async login(credentials: LoginCredentials): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>(endpoints.auth.login, credentials);

        apiClient.setTokens(
            response.data.tokens.access_token,
            response.data.tokens.refresh_token
        );

        return response.data;
    }

    async register(data: RegisterData): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>(endpoints.auth.register, data);

        apiClient.setTokens(
            response.data.tokens.access_token,
            response.data.tokens.refresh_token
        );

        return response.data;
    }

    async logout(): Promise<void> {
        try {
            await apiClient.post(endpoints.auth.logout);
        } catch (error) {
            console.error(error);
        } finally {
            apiClient.clearTokens();
        }
    }

    async me(): Promise<User> {
        const response = await apiClient.get<User>(endpoints.auth.me);
        return response.data;
    }

    async refreshToken(): Promise<AuthTokens> {
        const response = await apiClient.post<AuthTokens>(endpoints.auth.refresh);

        apiClient.setTokens(
            response.data.access_token,
            response.data.refresh_token
        );

        return response.data;
    }

    onUnauthorized(callback: () => void): void {
        apiClient.setOnUnauthorized(callback);
    }
}

export const authService = new AuthService();
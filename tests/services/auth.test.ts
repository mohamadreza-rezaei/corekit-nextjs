import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from '@/services/auth';
import { apiClient } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';

// Mock کردن apiClient
vi.mock('@/lib/api/client', () => ({
    apiClient: {
        post: vi.fn(),
        get: vi.fn(),
        setTokens: vi.fn(),
        clearTokens: vi.fn(),
        setOnUnauthorized: vi.fn(),
    },
}));

describe('AuthService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('login', () => {
        it('should login successfully and set tokens', async () => {
            const mockResponse = {
                data: {
                    user: { id: 1, name: 'John', email: 'john@example.com' },
                    tokens: { access_token: 'token', refresh_token: 'refresh', expires_in: 3600 },
                },
            };

            vi.mocked(apiClient.post).mockResolvedValueOnce(mockResponse);

            const result = await authService.login({
                email: 'john@example.com',
                password: 'password',
            });

            expect(result.user).toEqual({ id: 1, name: 'John', email: 'john@example.com' });
            expect(apiClient.setTokens).toHaveBeenCalledWith('token', 'refresh');
        });

        it('should throw error on invalid credentials', async () => {
            vi.mocked(apiClient.post).mockRejectedValueOnce(new Error('Invalid credentials'));

            await expect(
                authService.login({ email: 'wrong@test.com', password: 'wrong' })
            ).rejects.toThrow('Invalid credentials');
        });
    });

    describe('register', () => {
        it('should register successfully and set tokens', async () => {
            const mockResponse = {
                data: {
                    user: { id: 2, name: 'Jane', email: 'jane@example.com' },
                    tokens: { access_token: 'new-token', refresh_token: 'new-refresh', expires_in: 3600 },
                },
            };

            vi.mocked(apiClient.post).mockResolvedValueOnce(mockResponse);

            const result = await authService.register({
                name: 'Jane',
                email: 'jane@example.com',
                password: 'password123',
                password_confirmation: 'password123',
            });

            expect(result.user.email).toBe('jane@example.com');
            expect(apiClient.setTokens).toHaveBeenCalledWith('new-token', 'new-refresh');
        });
    });

    describe('logout', () => {
        it('should logout and clear tokens', async () => {
            vi.mocked(apiClient.post).mockResolvedValueOnce({ data: {}, success: true });

            await authService.logout();

            expect(apiClient.post).toHaveBeenCalledWith(endpoints.auth.logout);
            expect(apiClient.clearTokens).toHaveBeenCalled();
        });

        it('should clear tokens even if API call fails', async () => {
            vi.mocked(apiClient.post).mockRejectedValueOnce(new Error('Network error'));

            await authService.logout();

            expect(apiClient.clearTokens).toHaveBeenCalled();
        });
    });

    describe('me', () => {
        it('should return current user', async () => {
            const mockUser = { id: 1, name: 'John', email: 'john@example.com' };
            vi.mocked(apiClient.get).mockResolvedValueOnce({ data: mockUser, success: true });

            const result = await authService.me();

            expect(result).toEqual(mockUser);
            expect(apiClient.get).toHaveBeenCalledWith(endpoints.auth.me);
        });
    });

    describe('onUnauthorized', () => {
        it('should set callback for unauthorized', () => {
            const callback = vi.fn();
            authService.onUnauthorized(callback);

            expect(apiClient.setOnUnauthorized).toHaveBeenCalledWith(callback);
        });
    });
});
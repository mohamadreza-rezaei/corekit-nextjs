import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from '@/services/auth';
import { apiClient } from '@/lib/api/client';
import { endpoints } from '@/lib/api/endpoints';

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

    // ============================================
    // sendOtp Tests
    // ============================================

    describe('sendOtp', () => {
        it('should send OTP successfully and return token', async () => {
            const mockResponse = {
                data: {
                    token: 'abc123def456...',
                },
                success: true,
            };

            vi.mocked(apiClient.post).mockResolvedValueOnce(mockResponse);

            const result = await authService.sendOtp('09121234567');

            expect(result.token).toBe('abc123def456...');
            expect(apiClient.post).toHaveBeenCalledWith(
                endpoints.auth.sendOtp,
                { mobile: '09121234567' }
            );
        });

        it('should throw error on API failure', async () => {
            vi.mocked(apiClient.post).mockRejectedValueOnce(
                new Error('Too many requests')
            );

            await expect(
                authService.sendOtp('09121234567')
            ).rejects.toThrow('Too many requests');
        });
    });

    // ============================================
    // verifyOtp Tests
    // ============================================

    describe('verifyOtp', () => {
        it('should verify OTP successfully and set tokens', async () => {
            const mockResponse = {
                data: {
                    user: {
                        id: 1,
                        name: 'John',
                        email: 'john@test.com',
                        mobile: '09121234567',
                        created_at: '2024-01-01',
                        updated_at: '2024-01-01',
                    },
                    token: 'sanctum-token-xyz',
                },
                success: true,
            };

            vi.mocked(apiClient.post).mockResolvedValueOnce(mockResponse);

            const result = await authService.verifyOtp(
                '09121234567',
                '1234',
                'abc123def456...'
            );

            expect(result.user.id).toBe(1);
            expect(result.user.mobile).toBe('09121234567');
            expect(apiClient.setTokens).toHaveBeenCalledWith('sanctum-token-xyz');
        });

        it('should throw error on invalid OTP', async () => {
            vi.mocked(apiClient.post).mockRejectedValueOnce(
                new Error('Invalid verification code')
            );

            await expect(
                authService.verifyOtp('09121234567', '0000', 'token')
            ).rejects.toThrow('Invalid verification code');
        });

        it('should throw error when OTP expired', async () => {
            vi.mocked(apiClient.post).mockRejectedValueOnce(
                new Error('This code has expired')
            );

            await expect(
                authService.verifyOtp('09121234567', '1234', 'expired-token')
            ).rejects.toThrow('This code has expired');
        });

        it('should throw error on maximum attempts exceeded', async () => {
            vi.mocked(apiClient.post).mockRejectedValueOnce(
                new Error('Maximum attempts exceeded')
            );

            await expect(
                authService.verifyOtp('09121234567', '1234', 'token')
            ).rejects.toThrow('Maximum attempts exceeded');
        });
    });

    // ============================================
    // loginWithPassword Tests
    // ============================================

    describe('loginWithPassword', () => {
        it('should login with password successfully', async () => {
            const mockResponse = {
                data: {
                    user: {
                        id: 1,
                        name: 'John',
                        email: 'john@test.com',
                        mobile: '09121234567',
                        created_at: '2024-01-01',
                        updated_at: '2024-01-01',
                    },
                    token: 'password-login-token',
                },
                success: true,
            };

            vi.mocked(apiClient.post).mockResolvedValueOnce(mockResponse);

            const result = await authService.loginWithPassword(
                '09121234567',
                'password123'
            );

            expect(result.user.id).toBe(1);
            expect(apiClient.setTokens).toHaveBeenCalledWith('password-login-token');
        });

        it('should throw error on invalid credentials', async () => {
            vi.mocked(apiClient.post).mockRejectedValueOnce(
                new Error('Invalid credentials')
            );

            await expect(
                authService.loginWithPassword('09121234567', 'wrong')
            ).rejects.toThrow('Invalid credentials');
        });
    });

    // ============================================
    // register Tests
    // ============================================

    describe('register', () => {
        it('should register successfully and set tokens', async () => {
            const mockResponse = {
                data: {
                    user: {
                        id: 2,
                        name: 'Jane',
                        email: 'jane@test.com',
                        mobile: '09121234567',
                        created_at: '2024-01-01',
                        updated_at: '2024-01-01',
                    },
                    token: 'register-token',
                },
                success: true,
            };

            vi.mocked(apiClient.post).mockResolvedValueOnce(mockResponse);

            const result = await authService.register({
                name: 'Jane',
                mobile: '09121234567',
                password: 'password123',
                password_confirmation: 'password123',
            });

            expect(result.user.name).toBe('Jane');
            expect(apiClient.setTokens).toHaveBeenCalledWith('register-token');
        });

        it('should throw error on validation failure', async () => {
            vi.mocked(apiClient.post).mockRejectedValueOnce(
                new Error('The mobile has already been taken')
            );

            await expect(
                authService.register({
                    name: 'Jane',
                    mobile: '09121234567',
                    password: 'password123',
                    password_confirmation: 'password123',
                })
            ).rejects.toThrow('The mobile has already been taken');
        });
    });

    // ============================================
    // logout Tests
    // ============================================

    describe('logout', () => {
        it('should logout and clear tokens', async () => {
            vi.mocked(apiClient.post).mockResolvedValueOnce({
                data: {},
                success: true
            });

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

    // ============================================
    // me Tests
    // ============================================

    describe('me', () => {
        it('should return current user', async () => {
            const mockUser = {
                id: 1,
                name: 'John',
                email: 'john@test.com',
                mobile: '09121234567',
                created_at: '2024-01-01',
                updated_at: '2024-01-01',
            };

            vi.mocked(apiClient.get).mockResolvedValueOnce({
                data: mockUser,
                success: true
            });

            const result = await authService.me();

            expect(result).toEqual(mockUser);
            expect(apiClient.get).toHaveBeenCalledWith(endpoints.auth.me);
        });

        it('should throw error when not authenticated', async () => {
            vi.mocked(apiClient.get).mockRejectedValueOnce(
                new Error('Unauthenticated')
            );

            await expect(authService.me()).rejects.toThrow('Unauthenticated');
        });
    });

    // ============================================
    // onUnauthorized Tests
    // ============================================

    describe('onUnauthorized', () => {
        it('should set callback for unauthorized', () => {
            const callback = vi.fn();

            authService.onUnauthorized(callback);

            expect(apiClient.setOnUnauthorized).toHaveBeenCalledWith(callback);
        });
    });

    // ============================================
    // refreshToken Tests
    // ============================================

    describe('refreshToken', () => {
        it('should refresh token successfully', async () => {
            const mockResponse = {
                data: {
                    access_token: 'new-access-token',
                    refresh_token: 'new-refresh-token',
                    expires_in: 3600,
                },
                success: true,
            };

            vi.mocked(apiClient.post).mockResolvedValueOnce(mockResponse);

            const result = await authService.refreshToken();

            expect(result.access_token).toBe('new-access-token');
            expect(apiClient.setTokens).toHaveBeenCalledWith(
                'new-access-token',
                'new-refresh-token'
            );
        });
    });
});
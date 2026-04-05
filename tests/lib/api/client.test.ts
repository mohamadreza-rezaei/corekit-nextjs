import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApiClient } from '@/lib/api/client';
import { UnauthorizedError, ValidationError, NetworkError } from '@/lib/api/errors';

// Mock کردن fetch
global.fetch = vi.fn();

describe('ApiClient', () => {
    let client: ApiClient;

    beforeEach(() => {
        client = new ApiClient('http://localhost:3000/api');
        vi.clearAllMocks();
    });

    describe('request', () => {
        it('should make successful GET request', async () => {
            const mockResponse = { data: { id: 1, name: 'Test' }, success: true };
            (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            const result = await client.get<{ id: number; name: string }>('/users/1');

            expect(result.data).toEqual({ id: 1, name: 'Test' });
            expect(global.fetch).toHaveBeenCalledWith(
                'http://localhost:3000/api/users/1',
                expect.objectContaining({ method: 'GET' })
            );
        });

        it('should make successful POST request with body', async () => {
            const mockResponse = { data: { id: 1 }, success: true };
            (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            const result = await client.post<{ id: number }>('/users', { name: 'New User' });

            expect(result.data).toEqual({ id: 1 });
            expect(global.fetch).toHaveBeenCalledWith(
                'http://localhost:3000/api/users',
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify({ name: 'New User' }),
                })
            );
        });

        it('should include Authorization header when token is set', async () => {
            client.setTokens('test-token');

            const mockResponse = { data: {}, success: true };
            (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            await client.get('/users');

            expect(global.fetch).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    headers: expect.objectContaining({
                        'Authorization': 'Bearer test-token',
                    }),
                })
            );
        });

        it('should throw UnauthorizedError on 401', async () => {
            const mockResponse = { message: 'Unauthorized', code: 'UNAUTHORIZED' };
            (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                ok: false,
                status: 401,
                json: async () => mockResponse,
            });

            await expect(client.get('/protected')).rejects.toThrow(UnauthorizedError);
        });

        it('should throw ValidationError on 422 with errors', async () => {
            const mockResponse = {
                message: 'Validation failed',
                code: 'VALIDATION_ERROR',
                errors: { email: ['The email is required'] },
            };
            (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                ok: false,
                status: 422,
                json: async () => mockResponse,
            });

            await expect(client.post('/register', {})).rejects.toThrow(ValidationError);
        });

        it('should throw NetworkError on network failure', async () => {
            (global.fetch as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
                new TypeError('Failed to fetch')
            );

            await expect(client.get('/users')).rejects.toThrow(NetworkError);
        });

        it('should call onUnauthorized callback on 401', async () => {
            const callback = vi.fn();
            client.setOnUnauthorized(callback);

            const mockResponse = { message: 'Unauthorized' };
            (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                ok: false,
                status: 401,
                json: async () => mockResponse,
            });

            try {
                await client.get('/protected');
            } catch (e) {
                // ignore error
            }

            expect(callback).toHaveBeenCalled();
        });
    });

    describe('tokens', () => {
        it('should set and clear tokens', () => {
            client.setTokens('access-token', 'refresh-token');
            client.clearTokens();

            // Tokens are internal, so we verify by making a request
            const mockResponse = { data: {}, success: true };
            (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                ok: true,
                json: async () => mockResponse,
            });

            client.get('/users');

            expect(global.fetch).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    headers: expect.not.objectContaining({
                        'Authorization': expect.any(String),
                    }),
                })
            );
        });
    });
});
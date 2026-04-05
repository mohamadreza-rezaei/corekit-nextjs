// tests/hooks/useTheme.test.tsx
import { renderHook, act, waitFor } from '@testing-library/react';
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('ThemeContext', () => {
    // wrapper برای wrap کردن کامپوننت با Context Provider
    const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ThemeProvider initialTheme="light">{children}</ThemeProvider>
    );

    beforeEach(() => {
        localStorage.clear();
        document.documentElement.className = '';
    });

    describe('initialization', () => {
        it('should initialize with initialTheme when provided', () => {
            const { result } = renderHook(() => useTheme(), {
                wrapper: ({ children }) => (
                    <ThemeProvider initialTheme="dark">{children}</ThemeProvider>
                ),
            });

            expect(result.current.theme).toBe('dark');
        });

        it('should default to light theme when no initialTheme provided', () => {
            const { result } = renderHook(() => useTheme(), {
                wrapper: ({ children }) => (
                    <ThemeProvider>{children}</ThemeProvider>
                ),
            });

            expect(result.current.theme).toBe('light');
        });

        it('should read theme from localStorage on mount', () => {
            localStorage.setItem('theme', 'dark');

            const { result } = renderHook(() => useTheme(), { wrapper });

            expect(result.current.theme).toBe('dark');
        });
    });

    describe('toggleTheme', () => {
        it('should toggle from light to dark', async () => {
            const { result } = renderHook(() => useTheme(), { wrapper });

            act(() => {
                result.current.toggleTheme();
            });

            await waitFor(() => {
                expect(result.current.theme).toBe('dark');
            });
        });

        it('should toggle from dark to light', async () => {
            const { result } = renderHook(() => useTheme(), {
                wrapper: ({ children }) => (
                    <ThemeProvider initialTheme="dark">{children}</ThemeProvider>
                ),
            });

            act(() => {
                result.current.toggleTheme();
            });

            await waitFor(() => {
                expect(result.current.theme).toBe('light');
            });
        });

        it('should persist theme to localStorage', async () => {
            const { result } = renderHook(() => useTheme(), { wrapper });

            act(() => {
                result.current.toggleTheme();
            });

            await waitFor(() => {
                expect(localStorage.getItem('theme')).toBe('dark');
            });
        });

        it('should add dark class to html element', async () => {
            const { result } = renderHook(() => useTheme(), { wrapper });

            act(() => {
                result.current.toggleTheme();
            });

            await waitFor(() => {
                expect(document.documentElement.classList.contains('dark')).toBe(true);
            });
        });
    });

    describe('setTheme', () => {
        it('should set specific theme', async () => {
            const { result } = renderHook(() => useTheme(), { wrapper });

            act(() => {
                result.current.setTheme('dark');
            });

            await waitFor(() => {
                expect(result.current.theme).toBe('dark');
            });
        });

        it('should set cookie when theme changes', async () => {
            const { result } = renderHook(() => useTheme(), { wrapper });

            act(() => {
                result.current.setTheme('dark');
            });

            await waitFor(() => {
                expect(document.cookie).toContain('theme=dark');
            });
        });
    });

    describe('error handling', () => {
        it('should throw error when used outside provider', () => {
            const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

            expect(() => {
                renderHook(() => useTheme());
            }).toThrow('useTheme must be used within a ThemeProvider');

            consoleError.mockRestore();
        });
    });
});
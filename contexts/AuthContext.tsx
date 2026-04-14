// src/contexts/AuthContext.tsx

'use client';

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    type ReactNode
} from 'react';
import { authService, RegisterData } from '@/services/auth';
import type { User } from '@/lib/api/types';

// ============================================
// Types
// ============================================

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

interface OtpState {
    token: string | null;      // توکن موقت OTP
    mobile: string | null;     // شماره موبایل برای تایید
    expiresAt: number | null;  // زمان انقضای توکن
}

interface AuthContextType extends AuthState {
    // احراز هویت با OTP
    sendOtp: (mobile: string) => Promise<{ token: string }>;
    verifyOtp: (otp: string, token?: string) => Promise<void>;

    // احراز هویت با پسورد (اختیاری)
    loginWithPassword: (mobile: string, password: string) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;

    // اطلاعات OTP
    otpState: OtpState;
    isOtpSent: boolean;
    canResendOtp: boolean;
}

// ============================================
// Context
// ============================================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ============================================
// Provider
// ============================================

export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
    });

    const [otpState, setOtpState] = useState<OtpState>({
        token: null,
        mobile: null,
        expiresAt: null,
    });

    // ============================================
    // Helpers
    // ============================================

    const canResendOtp = useCallback((): boolean => {
        if (!otpState.expiresAt) return true;
        return Date.now() >= otpState.expiresAt;
    }, [otpState.expiresAt]);

    const isOtpSent = useCallback((): boolean => {
        return !!otpState.token && !!otpState.mobile;
    }, [otpState.token, otpState.mobile]);

    // ============================================
    // Auth Methods
    // ============================================

    const checkAuth = useCallback(async () => {
        try {
            const user = await authService.me();
            setState({
                user,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch {
            setState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    }, []);

    const sendOtp = useCallback(async (mobile: string) => {
        const response = await authService.sendOtp(mobile);

        setOtpState({
            token: response.token,
            mobile,
            expiresAt: Date.now() + 60000, // ۶۰ ثانیه
        });

        return response;
    }, []);

    const verifyOtp = useCallback(async (otp: string, token?: string) => {
        const otpToken = token || otpState.token;
        const otpMobile = otpState.mobile;

        if (!otpMobile || !otpToken) {
            throw new Error('otpTokenNotFound');
        }

        const response = await authService.verifyOtp(otpMobile, otp, otpToken);

        // پاک کردن state موقت OTP
        setOtpState({
            token: null,
            mobile: null,
            expiresAt: null,
        });

        // ست کردن state نهایی
        setState({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
        });
    }, [otpState.mobile, otpState.token]);

    const loginWithPassword = useCallback(async (mobile: string, password: string) => {
        const response = await authService.loginWithPassword(mobile, password);

        setState({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
        });
    }, []);

    const register = useCallback(async (data: RegisterData) => {
        const response = await authService.register(data);

        setState({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
        });
    }, []);

    const logout = useCallback(async () => {
        await authService.logout();

        // پاک کردن OTP state
        setOtpState({
            token: null,
            mobile: null,
            expiresAt: null,
        });

        setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
        });
    }, []);

    // ============================================
    // Effects
    // ============================================

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    // تنظیم callback برای unauthorized
    useEffect(() => {
        authService.onUnauthorized(() => {
            setState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
            });
        });
    }, []);

    // ============================================
    // Render
    // ============================================

    const value: AuthContextType = {
        ...state,
        otpState,
        isOtpSent: isOtpSent(),
        canResendOtp: canResendOtp(),
        sendOtp,
        verifyOtp,
        loginWithPassword,
        register,
        logout,
        checkAuth,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// ============================================
// Hook
// ============================================

export function useAuth() {
    const context = useContext(AuthContext);

    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
}
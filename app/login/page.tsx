'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { getTranslation } from '@/utils/translations';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Loading } from '@/components/ui/Loading';

// ============================================
// Helper
// ============================================

function toEnglishDigits(str: string): string {
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    return str.replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)));
}

function isValidMobile(value: string): boolean {
    const english = toEnglishDigits(value);
    return /^09\d{9}$/.test(english);
}

// ============================================
// Validation Schema
// ============================================

const loginSchema = z.object({
    mobile: z
        .string()
        .min(11, 'validation.mobileLength')
        .max(11, 'validation.mobileLength')
        .refine(isValidMobile, 'validation.mobileInvalid'),
});

type LoginFormData = z.infer<typeof loginSchema>;

// ============================================
// Component
// ============================================

export default function LoginPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { language, direction } = useLanguage();
    const { sendOtp, isLoading: authLoading, isAuthenticated } = useAuth();

    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [countdown, setCountdown] = useState(0);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            mobile: '',
        },
    });

    const mobileValue = watch('mobile');

    // ============================================
    // Effects
    // ============================================

    // اگه قبلاً لاگین بود، بره داشبورد
    useEffect(() => {
        if (isAuthenticated && !authLoading) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, authLoading, router]);

    // اگه توکن OTP در URL باشه، بره صفحه تایید
    useEffect(() => {
        const token = searchParams.get('token');
        const mobile = searchParams.get('mobile');
        if (token && mobile) {
            router.push(`/login/verify?token=${token}&mobile=${mobile}`);
        }
    }, [searchParams, router]);

    // تبدیل خودکار اعداد فارسی به انگلیسی
    useEffect(() => {
        if (mobileValue) {
            const english = toEnglishDigits(mobileValue);
            if (english !== mobileValue) {
                setValue('mobile', english);
            }
        }
    }, [mobileValue, setValue]);

    // تایمر شمارش معکوس
    useEffect(() => {
        if (countdown <= 0) return;

        const timer = setInterval(() => {
            setCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [countdown]);

    // ============================================
    // Handlers
    // ============================================

    const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;

        // فقط اعداد فارسی و انگلیسی
        const filtered = value.replace(/[^\d۰-۹]/g, '');

        // حداکثر ۱۱ کاراکتر
        if (filtered.length <= 11) {
            setValue('mobile', filtered);
        }
    };

    const onSubmit = async (data: LoginFormData) => {
        setError('');
        setIsSubmitting(true);

        try {
            console.log('📤 Sending OTP to:', data.mobile);
            await sendOtp(data.mobile);
            console.log('✅ OTP sent successfully');
            router.push(`/login/verify?mobile=${data.mobile}`);
        } catch (err) {
            console.error('❌ OTP Error:', err);
            const message = err instanceof Error ? err.message : 'unknown';
            setError(getTranslation(language, message));
        } finally {
            setIsSubmitting(false);
        }
    };

    // ============================================
    // Loading State
    // ============================================

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <Loading size="lg" />
            </div>
        );
    }

    // ============================================
    // Render
    // ============================================

    return (
        <div
            className="min-h-[calc(100vh-200px)] flex items-center justify-center px-4 py-8"
            dir={direction}
        >
            <div className="w-full max-w-md">
                {/* Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 px-6 py-6 text-center">
                        <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                            <svg
                                className="w-7 h-7 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                />
                            </svg>
                        </div>
                        <h1 className="text-xl font-bold text-white">
                            {getTranslation(language, 'auth.login.title')}
                        </h1>
                        <p className="text-blue-100 mt-1 text-sm">
                            {getTranslation(language, 'auth.login.subtitle')}
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
                        {error && (
                            <Alert
                                type="error"
                                message={getTranslation(language, error)}
                            />
                        )}

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {getTranslation(language, 'auth.login.mobile')}
                            </label>
                            <input
                                type="tel"
                                inputMode="numeric"
                                maxLength={11}
                                value={mobileValue}
                                onChange={handleMobileChange}
                                placeholder={getTranslation(language, 'auth.login.mobilePlaceholder')}
                                className={`
                  w-full px-4 py-3 rounded-xl text-center text-lg tracking-widest
                  border-2 bg-gray-50 dark:bg-gray-900
                  text-gray-900 dark:text-white
                  placeholder:text-gray-400 dark:placeholder:text-gray-500
                  transition-all duration-200
                  focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                  ${errors.mobile
                                    ? 'border-red-500 focus:ring-red-500'
                                    : 'border-gray-200 dark:border-gray-700'
                                }
                `}
                                dir="ltr"
                                autoComplete="tel"
                            />
                            {errors.mobile ? (
                                <p className="text-sm text-red-600 dark:text-red-400 text-center">
                                    {getTranslation(language, errors.mobile.message as string)}
                                </p>
                            ) : (
                                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                                    {getTranslation(language, 'auth.login.mobileHint')}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                            isLoading={isSubmitting}
                        >
                            {getTranslation(language, 'auth.login.submit')}
                        </Button>

                        {/* Footer */}
                        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                            {getTranslation(language, 'auth.login.noAccount')}{' '}
                            <span className="text-blue-600 dark:text-blue-400 font-medium">
                {getTranslation(language, 'auth.login.register')}
              </span>
                        </p>
                    </form>
                </div>

                {/* Footer Text */}
                <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-4">
                    {getTranslation(language, 'auth.login.terms')}
                </p>
            </div>
        </div>
    );
}
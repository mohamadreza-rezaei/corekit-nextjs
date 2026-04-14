'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { getTranslation } from '@/utils/translations';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Loading } from '@/components/ui/Loading';

// ============================================
// Helper
// ============================================

function toEnglishDigits(str: string): string {
    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    return str.replace(/[۰-۹]/g, (d) => String(persianDigits.indexOf(d)));
}

// ============================================
// Validation Schema
// ============================================

const verifySchema = z.object({
    otp: z
        .string()
        .length(4, 'otp_required')
        .regex(/^\d{4}$/, 'otp_invalid'),
});

type VerifyFormData = z.infer<typeof verifySchema>;

// ============================================
// Component
// ============================================

export default function VerifyPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { language, direction } = useLanguage();
    const { verifyOtp, sendOtp, isLoading: authLoading, isAuthenticated } = useAuth();

    const mobile = searchParams.get('mobile') || '';
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [countdown, setCountdown] = useState(60);
    const [canResend, setCanResend] = useState(false);

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const {
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
    } = useForm<VerifyFormData>({
        resolver: zodResolver(verifySchema),
        defaultValues: {
            otp: '',
        },
    });

    const otpValue = watch('otp');

    // ============================================
    // Effects
    // ============================================

    useEffect(() => {
        if (isAuthenticated && !authLoading) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, authLoading, router]);

    useEffect(() => {
        if (!mobile && !authLoading) {
            router.push('/login');
        }
    }, [mobile, authLoading, router]);

    useEffect(() => {
        if (countdown <= 0) {
            setCanResend(true);
            return;
        }

        const timer = setInterval(() => {
            setCountdown((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [countdown]);

    useEffect(() => {
        if (inputRefs.current[0]) {
            inputRefs.current[0]?.focus();
        }
    }, []);

    // ============================================
    // Handlers
    // ============================================

    const handleOtpChange = (index: number, value: string) => {
        // فقط عدد باشه
        if (!/^\d*$/.test(value)) return;

        if (value && index < 3) {
            inputRefs.current[index + 1]?.focus();
        }

        const otpArray = otpValue.split('');
        otpArray[index] = value;
        setValue('otp', otpArray.join(''));
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !otpValue[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 4);

        // تبدیل اعداد فارسی به انگلیسی
        const englishData = toEnglishDigits(pastedData);

        if (!/^\d{4}$/.test(englishData)) return;

        const otpArray = englishData.split('');
        otpArray.forEach((digit, index) => {
            setValue(`otp.${index}`, digit);
            if (inputRefs.current[index]) {
                inputRefs.current[index]!.value = digit;
            }
        });
        setValue('otp', englishData);

        inputRefs.current[3]?.focus();
    };

    const onSubmit = async (data: VerifyFormData) => {
        setError('');
        setIsSubmitting(true);

        try {
            await verifyOtp(data.otp);
            router.push('/dashboard');
        } catch (err) {
            const message = err instanceof Error ? err.message : 'unknown';
            setError(getTranslation(language, message));

            setValue('otp', '');
            inputRefs.current[0]?.focus();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResend = async () => {
        if (!canResend) return;

        setError('');
        setIsSubmitting(true);

        try {
            await sendOtp(mobile);
            setCountdown(60);
            setCanResend(false);
        } catch (err) {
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

    const maskedMobile = mobile
        ? `${mobile.slice(0, 4)} *** ${mobile.slice(-4)}`
        : '';

    return (
        <div
            className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-12"
            dir={direction}
        >
            <div className="w-full max-w-md">
                {/* Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 px-8 py-8 text-center">
                        <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg
                                className="w-8 h-8 text-white"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-bold text-white">
                            {getTranslation(language, 'auth.verify.title')}
                        </h1>
                        <p className="text-blue-100 mt-2 text-sm">
                            {getTranslation(language, 'auth.verify.subtitle', { mobile: maskedMobile })}
                        </p>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
                        {error && (
                            <Alert
                                type="error"
                                message={getTranslation(language, error)}
                            />
                        )}

                        {/* OTP Inputs */}
                        <div className="flex justify-center gap-3" dir="ltr">
                            {[0, 1, 2, 3].map((index) => (
                                <input
                                    key={index}
                                    ref={(el) => { inputRefs.current[index] = el; }}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    className={`
                    w-14 h-14 text-center text-xl font-bold rounded-xl
                    border-2 bg-gray-50 dark:bg-gray-700
                    text-gray-900 dark:text-white
                    placeholder:text-gray-400 dark:placeholder:text-gray-500
                    transition-all duration-200
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${errors.otp
                                        ? 'border-red-500 focus:ring-red-500'
                                        : 'border-gray-200 dark:border-gray-600'
                                    }
                  `}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    onPaste={handlePaste}
                                />
                            ))}
                        </div>

                        {errors.otp && (
                            <p className="text-center text-sm text-red-600 dark:text-red-400">
                                {getTranslation(language, errors.otp.message as string)}
                            </p>
                        )}

                        <Button
                            type="submit"
                            className="w-full"
                            size="lg"
                            isLoading={isSubmitting}
                            disabled={otpValue.length !== 4}
                        >
                            {getTranslation(language, 'auth.verify.submit')}
                        </Button>

                        {/* Resend */}
                        <div className="text-center">
                            {canResend ? (
                                <button
                                    type="button"
                                    onClick={handleResend}
                                    disabled={isSubmitting}
                                    className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium transition-colors"
                                >
                                    {getTranslation(language, 'auth.verify.resend')}
                                </button>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {getTranslation(language, 'auth.verify.countdown', { seconds: countdown })}
                                </p>
                            )}
                        </div>

                        {/* Back to Login */}
                        <p className="text-center">
                            <button
                                type="button"
                                onClick={() => router.push('/login')}
                                className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                            >
                                {getTranslation(language, 'auth.verify.back')}
                            </button>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { getTranslation } from '@/utils/translations';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Loading } from '@/components/ui/Loading';

const loginSchema = z.object({
    mobile: z
        .string()
        .min(11, 'validation.mobileLength')
        .max(11, 'validation.mobileLength')
        .regex(/^09\d{9}$/, 'validation.mobileInvalid'),
    password: z
        .string()
        .min(6, 'validation.passwordMin'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const { language } = useLanguage();
    const t = (key: string) => getTranslation(language, key);
    const router = useRouter();
    const { login } = useAuth();
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginFormData) => {
        setError('');
        setIsLoading(true);

        try {
            await login(data);
            router.push('/dashboard');
        } catch (err) {
            setError(t(err instanceof Error ? err.message : 'errors.unknown'));
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <Loading size="lg" />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4">
            <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
                <div className="text-center">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                        {t('auth.login.title')}
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        {t('auth.login.subtitle')}
                    </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
                    {error && (
                        <Alert type="error" message={error} />
                    )}

                    <div className="space-y-4">
                        <Input
                            {...register('mobile')}
                            type="tel"
                            label={t('auth.login.mobile')}
                            placeholder={t('auth.login.mobilePlaceholder')}
                            error={errors.mobile ? t('validation.mobileInvalid') : undefined}
                            autoComplete="tel"
                        />

                        <Input
                            {...register('password')}
                            type="password"
                            label={t('auth.login.password')}
                            placeholder={t('auth.login.passwordPlaceholder')}
                            error={errors.password ? t('validation.passwordMin', { min: 6 }) : undefined}
                            autoComplete="current-password"
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <Link
                            href="/forgot-password"
                            className="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400"
                        >
                            {t('auth.login.forgotPassword')}
                        </Link>
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        size="lg"
                        isLoading={isLoading}
                    >
                        {t('auth.login.submit')}
                    </Button>

                    <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                        {t('auth.login.noAccount')}{' '}
                        <Link href="/register" className="text-blue-600 hover:text-blue-500 font-medium dark:text-blue-400">
                            {t('auth.login.register')}
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
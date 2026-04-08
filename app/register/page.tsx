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

const registerSchema = z.object({
    mobile: z
        .string()
        .min(11, 'validation.mobileLength')
        .max(11, 'validation.mobileLength')
        .regex(/^09\d{9}$/, 'validation.mobileInvalid'),
    password: z
        .string()
        .min(6, 'validation.passwordMin'),
    password_confirmation: z
        .string()
        .min(6, 'validation.passwordMin'),
}).refine((data) => data.password === data.password_confirmation, {
    message: 'validation.passwordMismatch',
    path: ['password_confirmation'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const { language } = useLanguage();
    const t = (key: string) => getTranslation(language, key);
    const router = useRouter();
    const { register: registerUser } = useAuth();
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    const onSubmit = async (data: RegisterFormData) => {
        setError('');
        setIsLoading(true);

        try {
            await registerUser({
                mobile: data.mobile,
                password: data.password,
                password_confirmation: data.password_confirmation,
            });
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
                        {t('auth.register.title')}
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        {t('auth.register.subtitle')}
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
                            label={t('auth.register.mobile')}
                            placeholder={t('auth.register.mobilePlaceholder')}
                            error={errors.mobile ? t('validation.mobileInvalid') : undefined}
                            autoComplete="tel"
                        />

                        <Input
                            {...register('password')}
                            type="password"
                            label={t('auth.register.password')}
                            placeholder={t('auth.register.passwordPlaceholder')}
                            error={errors.password ? t('validation.passwordMin', { min: 6 }) : undefined}
                            autoComplete="new-password"
                        />

                        <Input
                            {...register('password_confirmation')}
                            type="password"
                            label={t('auth.register.passwordConfirmation')}
                            placeholder={t('auth.register.passwordConfirmationPlaceholder')}
                            error={errors.password_confirmation ? t('validation.passwordMismatch') : undefined}
                            autoComplete="new-password"
                        />
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        size="lg"
                        isLoading={isLoading}
                    >
                        {t('auth.register.submit')}
                    </Button>

                    <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                        {t('auth.register.hasAccount')}{' '}
                        <Link href="/login" className="text-blue-600 hover:text-blue-500 font-medium dark:text-blue-400">
                            {t('auth.register.login')}
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
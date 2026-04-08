import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface AlertProps {
    type?: 'error' | 'success' | 'warning' | 'info';
    message: string;
    className?: string;
}

const types = {
    error: 'bg-red-50 text-red-800 border-red-200',
    success: 'bg-green-50 text-green-800 border-green-200',
    warning: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    info: 'bg-blue-50 text-blue-800 border-blue-200',
};

export function Alert({ type = 'error', message, className }: AlertProps) {
    return (
        <div
            className={twMerge(
                clsx(
                    'p-4 rounded-lg border text-sm',
                    types[type],
                    className
                )
            )}
        >
            {message}
        </div>
    );
}
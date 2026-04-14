'use client';

import { useEffect, useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        async function startMSW() {
            if (process.env.NEXT_PUBLIC_API_MOCK === 'true') {
                const { worker } = await import('@/mocks/browser');
                await worker.start({
                    onUnhandledRequest: 'bypass',
                });
            }
            setReady(true);
        }

        startMSW();
    }, []);

    if (!ready) {
        return null;
    }

    return children;
}
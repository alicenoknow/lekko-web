'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { verifyEmail, LoginData } from '@/lib/api/auth';
import { getErrorMessage } from '@/lib/api/common';
import { useUserStore } from '@/store/user';
import { txt } from '@/nls/texts';
import Spinner from '@/components/Spinner';
import Card from '@/components/ui/Card';
import { Page } from '@/components/ui/Page';
import ActionButton from '@/components/buttons/ActionButton';

function ErrorBlock({
    message,
    onGoHome,
}: {
    message: string;
    onGoHome: () => void;
}) {
    return (
        <>
            <p role='alert' className='mb-4 font-bold text-err-2'>
                {message}
            </p>
            <ActionButton
                label={txt.confirmRegistration.goHome}
                onClick={onGoHome}
            />
        </>
    );
}

function ConfirmRegistrationContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');
    const { setUserFromToken } = useUserStore();

    const {
        mutate: verify,
        isPending,
        isSuccess,
        isError,
        error,
    } = useMutation({
        mutationFn: (t: string) => verifyEmail(t),
        onSuccess: async (data: LoginData) => {
            await setUserFromToken(data.access_token, data.refresh_token);
        },
    });

    // The verification token is single-use: guard against the effect running
    // twice (React Strict Mode), which would turn success into an error.
    const verifiedToken = useRef<string | null>(null);
    useEffect(() => {
        if (token && verifiedToken.current !== token) {
            verifiedToken.current = token;
            verify(token);
        }
    }, [token, verify]);

    useEffect(() => {
        if (!isSuccess) return;
        const timer = setTimeout(() => router.replace('/typer'), 2000);
        return () => clearTimeout(timer);
    }, [isSuccess, router]);

    const goHome = () => router.replace('/');

    return (
        <Page width='form' className='pt-12'>
            <Card padding='lg' className='flex flex-col gap-4'>
                <h1 className='text-[30px] leading-tight uppercase'>
                    {txt.confirmRegistration.header}
                </h1>
                <div aria-live='polite'>
                    {isPending && <Spinner />}
                    {!token && (
                        <ErrorBlock
                            message={txt.confirmRegistration.missingToken}
                            onGoHome={goHome}
                        />
                    )}
                    {isError && (
                        <ErrorBlock
                            message={getErrorMessage(
                                error,
                                txt.confirmRegistration.error
                            )}
                            onGoHome={goHome}
                        />
                    )}
                    {isSuccess && (
                        <p className='font-bold text-ok-text'>
                            {txt.confirmRegistration.success}
                        </p>
                    )}
                </div>
            </Card>
        </Page>
    );
}

function ConfirmRegistrationPage() {
    return (
        <Suspense
            fallback={
                <Page width='form' className='items-center pt-12'>
                    <Spinner />
                </Page>
            }
        >
            <ConfirmRegistrationContent />
        </Suspense>
    );
}

export default ConfirmRegistrationPage;

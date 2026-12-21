'use client';

import { Suspense, useState, useCallback, useEffect, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';

import { useUserStore } from '@/store/user';
import { loginUser, LoginData } from '@/lib/api/auth';
import { getErrorMessage } from '@/lib/api/common';
import { safeNextPath } from '@/lib/url';
import { canManageContent, hasAnyRole, PLAYER_ROLES } from '@/lib/admin';
import type { User } from '@/types/user';

import Link from 'next/link';
import { Page } from '@/components/ui/Page';
import { ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';
import FormField from '@/components/forms/FormField';
import ActionButton from '@/components/buttons/ActionButton';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import { AuthFormLayout } from '@/components/auth/AuthFormLayout';
import { REGISTRATION_OPEN } from '@/lib/features';

function homeFor(user: User | null): string {
    return canManageContent(user) && !hasAnyRole(user, PLAYER_ROLES)
        ? '/admin'
        : ROUTES.typer;
}

function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [submitAttempted, setSubmitAttempted] = useState(false);

    const router = useRouter();
    const searchParams = useSearchParams();
    const { setUserFromToken, user, hydrated } = useUserStore();
    const explicitNext = safeNextPath(searchParams.get('next'));
    const nextPath = explicitNext ?? homeFor(user);

    // Already signed in (e.g. opened /user/login from history): skip the form.
    useEffect(() => {
        if (hydrated && user) router.replace(nextPath);
    }, [hydrated, user, router, nextPath]);

    const isFormInvalid = useMemo(() => !email || !password, [email, password]);

    const { mutate: login, isPending: isSubmitting } = useMutation({
        mutationFn: () => loginUser(email, password),
        onSuccess: async (data: LoginData) => {
            const authenticated = await setUserFromToken(
                data.access_token,
                data.refresh_token
            );
            if (authenticated) {
                router.replace(
                    explicitNext ?? homeFor(useUserStore.getState().user)
                );
            } else {
                setErrorMessage(txt.errors.badAuth);
            }
        },
        onError: (err) =>
            setErrorMessage(getErrorMessage(err, txt.login.error)),
    });

    const handleSubmit = useCallback(
        (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            setSubmitAttempted(true);
            if (!isFormInvalid) login();
        },
        [isFormInvalid, login]
    );

    const validationMessage =
        submitAttempted && isFormInvalid ? txt.forms.fillAllInfo : '';

    return (
        <Page width='form' className='pt-12'>
            <AuthFormLayout
                title={txt.login.header}
                lead={txt.login.lead}
                onSubmit={handleSubmit}
                actions={
                    <ActionButton
                        label={txt.forms.login}
                        type='submit'
                        loading={isSubmitting}
                    />
                }
                footer={
                    REGISTRATION_OPEN ? (
                        <>
                            {txt.login.noAccountText}{' '}
                            <Link
                                href={ROUTES.register}
                                replace
                                className='inline-flex min-h-11 items-center px-1 font-bold'
                            >
                                {txt.login.registerLink}
                            </Link>
                        </>
                    ) : (
                        <span className='text-muted'>
                            {txt.login.registrationClosed}
                        </span>
                    )
                }
            >
                <FormField
                    label={txt.forms.email}
                    id='email'
                    type='email'
                    autoComplete='email'
                    placeholder={txt.login.emailPlaceholder}
                    className=''
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setErrorMessage('');
                    }}
                    required
                />
                <FormField
                    label={txt.forms.password}
                    id='password'
                    type='password'
                    autoComplete='current-password'
                    placeholder={txt.login.passwordPlaceholder}
                    className=''
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMessage('');
                    }}
                    required
                />
                <ErrorMessage
                    errorMessage={validationMessage || errorMessage}
                />
            </AuthFormLayout>
        </Page>
    );
}

export default function LoginPageWithSuspense() {
    return (
        <Suspense>
            <LoginPage />
        </Suspense>
    );
}

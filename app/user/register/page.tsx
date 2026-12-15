'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import { registerUser } from '@/lib/api/auth';
import { getErrorMessage as apiErrorMessage } from '@/lib/api/common';
import { Page } from '@/components/ui/Page';
import { ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';
import FormField from '@/components/forms/FormField';
import ActionButton from '@/components/buttons/ActionButton';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import { logger } from '@/lib/logger';
import { AuthFormLayout } from '@/components/auth/AuthFormLayout';
import Card from '@/components/ui/Card';
import { REGISTRATION_OPEN } from '@/lib/features';

// Must match the backend's `min=8` rule.
const MIN_PASSWORD_LENGTH = 8;

function RegisterForm() {
    const [form, setForm] = useState({
        username: '',
        email: '',
        password: '',
        passwordRepeat: '',
    });

    const [errorMessage, setErrorMessage] = useState('');
    const [registered, setRegistered] = useState(false);
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const [accepted, setAccepted] = useState(false);

    const handleChange =
        (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            setForm((prev) => ({ ...prev, [field]: e.target.value }));
            setErrorMessage('');
            setRegistered(false);
        };

    const isFormInvalid = useMemo(() => {
        const { username, email, password, passwordRepeat } = form;
        return (
            !username ||
            !email ||
            !password ||
            !passwordRepeat ||
            password.length < MIN_PASSWORD_LENGTH ||
            password !== passwordRepeat ||
            !accepted
        );
    }, [form, accepted]);

    const { mutate: register, isPending: isSubmitting } = useMutation({
        mutationFn: () =>
            registerUser(form.email, form.username, form.password),
        onSuccess: () => setRegistered(true),
        onError: (err) => {
            logger.error('Register error:', err);
            setErrorMessage(apiErrorMessage(err, txt.register.error));
        },
    });

    const handleSubmit = useCallback(
        (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            setSubmitAttempted(true);
            if (!isFormInvalid) register();
        },
        [isFormInvalid, register]
    );

    const getErrorMessage = () => {
        if (
            form.password &&
            form.passwordRepeat &&
            form.password !== form.passwordRepeat
        )
            return txt.register.passwordMismatch;
        if (
            form.password &&
            form.password.length < MIN_PASSWORD_LENGTH &&
            (submitAttempted || form.passwordRepeat)
        )
            return txt.errors.passwordTooShort;
        if (submitAttempted && isFormInvalid)
            return Object.values(form).every(Boolean)
                ? txt.register.acceptRequired
                : txt.forms.fillAllInfo;
        return errorMessage;
    };

    const field = (
        name: keyof typeof form,
        props: {
            label: string;
            type: string;
            autoComplete: string;
            placeholder?: string;
            hint?: string;
        }
    ) => (
        <FormField
            id={name}
            value={form[name]}
            onChange={handleChange(name)}
            className=''
            required
            {...props}
        />
    );

    return (
        <Page width='medium' className='pt-12'>
            <div className='flex flex-wrap items-start gap-6'>
                <AuthFormLayout
                    eyebrow={txt.register.step1}
                    title={txt.register.header}
                    onSubmit={handleSubmit}
                    actions={
                        <ActionButton
                            label={txt.register.submit}
                            type='submit'
                            loading={isSubmitting}
                        />
                    }
                    footer={
                        <>
                            {txt.register.hasAccountText}{' '}
                            <Link
                                href={ROUTES.login}
                                replace
                                className='inline-flex min-h-11 items-center px-1 font-bold'
                            >
                                {txt.register.loginLink}
                            </Link>
                        </>
                    }
                >
                    {field('username', {
                        label: txt.register.usernameLabel,
                        type: 'text',
                        autoComplete: 'username',
                        placeholder: txt.register.usernamePlaceholder,
                        hint: txt.register.usernameHint,
                    })}
                    {field('email', {
                        label: txt.forms.email,
                        type: 'email',
                        autoComplete: 'email',
                        placeholder: txt.login.emailPlaceholder,
                    })}
                    {field('password', {
                        label: txt.forms.password,
                        type: 'password',
                        autoComplete: 'new-password',
                        placeholder: txt.register.passwordPlaceholder.replace(
                            '{count}',
                            String(MIN_PASSWORD_LENGTH)
                        ),
                    })}
                    {field('passwordRepeat', {
                        label: txt.forms.repeatPassword,
                        type: 'password',
                        autoComplete: 'new-password',
                        placeholder: txt.register.repeatPlaceholder,
                    })}
                    <label className='flex items-start gap-2.5 text-sm leading-normal'>
                        <input
                            type='checkbox'
                            checked={accepted}
                            onChange={(e) => {
                                setAccepted(e.target.checked);
                                setErrorMessage('');
                            }}
                            className='mt-0.5 size-5 flex-none accent-(--color-accent)'
                        />
                        <span>
                            {txt.register.acceptBefore}
                            <Link href={ROUTES.terms} target='_blank'>
                                {txt.register.acceptTerms}
                            </Link>
                            {txt.register.acceptAnd}
                            <Link href={ROUTES.privacy} target='_blank'>
                                {txt.register.acceptPrivacy}
                            </Link>
                            {txt.register.acceptAfter}
                        </span>
                    </label>
                    <ErrorMessage
                        errorMessage={registered ? '' : getErrorMessage()}
                    />
                </AuthFormLayout>

                <section
                    aria-live='polite'
                    className='on-dark flex min-w-0 flex-[1_1_400px] flex-col gap-4 rounded-xl p-6 sm:p-7'
                >
                    <p className='text-xs font-bold tracking-[1px] text-lime uppercase'>
                        {txt.register.step2}
                    </p>
                    <h2 className='text-[30px] leading-tight uppercase'>
                        {txt.register.checkInbox}
                    </h2>
                    {registered ? (
                        <>
                            <p className='leading-relaxed text-on-dark-muted'>
                                {txt.register.sentBefore}
                                <strong className='[overflow-wrap:anywhere] text-on-dark'>
                                    {form.email}
                                </strong>
                                {txt.register.sentAfter}
                            </p>
                            <p className='text-sm leading-relaxed text-on-dark-muted'>
                                {txt.register.spamHint}
                            </p>
                        </>
                    ) : (
                        <p className='leading-relaxed text-on-dark-muted'>
                            {txt.register.step2Idle}
                        </p>
                    )}
                </section>
            </div>
        </Page>
    );
}

function RegistrationClosed() {
    return (
        <Page width='medium' className='pt-12'>
            <Card as='section' padding='lg' className='flex flex-col gap-4'>
                <h1 className='text-[30px] leading-tight uppercase'>
                    {txt.register.header}
                </h1>
                <p className='leading-relaxed text-muted-2'>
                    {txt.register.closed}
                </p>
                <p className='text-[15px]'>
                    {txt.register.hasAccountText}{' '}
                    <Link
                        href={ROUTES.login}
                        replace
                        className='inline-flex min-h-11 items-center px-1 font-bold'
                    >
                        {txt.register.loginLink}
                    </Link>
                </p>
            </Card>
        </Page>
    );
}

export default function RegisterPage() {
    return REGISTRATION_OPEN ? <RegisterForm /> : <RegistrationClosed />;
}

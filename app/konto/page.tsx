'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/ranking/Avatar';
import ArrowLink from '@/components/ui/ArrowLink';
import { Button, ButtonLink } from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Page } from '@/components/ui/Page';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import { fetchCurrentUser, fetchCurrentUserRanking } from '@/lib/api/users';
import { formatDate } from '@/lib/dateUtils';
import { ROUTES } from '@/lib/routes';
import { useUserStore } from '@/store/user';
import { txt } from '@/nls/texts';

const t = txt.account;

function Stat({ value, label }: { value: number; label: string }) {
    return (
        <div className='flex-[1_1_130px] rounded-lg bg-ground px-4 py-3'>
            <dd className='text-2xl font-bold tabular-nums'>{value}</dd>
            <dt className='text-xs text-muted uppercase'>{label}</dt>
        </div>
    );
}

function Detail({
    label,
    value,
    hint,
}: {
    label: string;
    value: string;
    hint?: string;
}) {
    return (
        <div className='flex min-w-0 flex-[1_1_240px] flex-col gap-1'>
            <dt className='text-[13px] font-bold text-muted uppercase'>
                {label}
            </dt>
            <dd className='text-lg [overflow-wrap:anywhere]'>{value}</dd>
            {hint && <dd className='text-[13px] text-muted-2'>{hint}</dd>}
        </div>
    );
}

/** Read-only account page: the backend has no account-editing endpoints. */
export default function AccountPage() {
    const router = useRouter();
    const { user, token } = useAuthenticatedUser();
    const logout = useUserStore((s) => s.logout);

    const profile = useQuery({
        queryKey: ['users', 'me'],
        queryFn: () => fetchCurrentUser(token),
        enabled: !!token,
        staleTime: 5 * 60 * 1000,
    });
    const ranking = useQuery({
        queryKey: ['userRanking', 'me', undefined],
        queryFn: () => fetchCurrentUserRanking(token),
        enabled: !!token,
        staleTime: 60 * 1000,
    });
    const { place, totalPoints } = ranking.data ?? {};

    return (
        <Page width='medium' className='gap-6'>
            <header className='flex flex-wrap items-center gap-4'>
                <Avatar username={user.username} size={72} />
                <div className='flex min-w-0 flex-[999_1_240px] flex-col gap-0.5'>
                    <h1 className='text-[34px] leading-tight [overflow-wrap:anywhere]'>
                        {user.username}
                    </h1>
                    {profile.data?.created_at && (
                        <p className='text-sm text-muted-2'>
                            {t.since.replace(
                                '{date}',
                                formatDate(profile.data.created_at)
                            )}
                        </p>
                    )}
                </div>
                <Button
                    variant='outline'
                    onClick={() => {
                        logout({ revokeSession: true });
                        router.replace(ROUTES.login);
                    }}
                >
                    {txt.nav.logout}
                </Button>
            </header>

            <Card as='section' className='flex flex-col gap-3.5'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                    <h2 className='text-base uppercase'>{t.typer}</h2>
                    <ArrowLink href={`${ROUTES.typer}/ranking`}>
                        {t.rankingLink}
                    </ArrowLink>
                </div>
                {place != null && totalPoints != null ? (
                    <dl className='flex flex-wrap gap-3'>
                        <Stat value={totalPoints} label={t.points} />
                        <Stat value={place} label={t.place} />
                    </dl>
                ) : (
                    !ranking.isLoading && (
                        <div className='flex flex-col items-start gap-3'>
                            <p className='text-muted-2'>{t.noStats}</p>
                            <ButtonLink href={ROUTES.typer} size='sm'>
                                {t.typerCta}
                            </ButtonLink>
                        </div>
                    )
                )}
            </Card>

            <Card as='section' className='flex flex-col gap-4'>
                <h2 className='text-base uppercase'>{t.data}</h2>
                <dl className='flex flex-wrap gap-4'>
                    <Detail
                        label={t.username}
                        value={user.username}
                        hint={t.usernameHint}
                    />
                    {profile.data?.email && (
                        <Detail label={t.email} value={profile.data.email} />
                    )}
                </dl>
                {profile.isError && (
                    <p role='alert' className='text-sm font-bold text-err-2'>
                        {t.loadError}
                    </p>
                )}
            </Card>
        </Page>
    );
}

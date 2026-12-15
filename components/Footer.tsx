import Link from 'next/link';
import { ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';

const founder = 'Krystian Wieteska';

const creators = [
    { name: 'Alicja Niewiadomska', github: 'https://github.com/alicenoknow' },
    { name: 'Filip Juza', github: 'https://github.com/filipio' },
];

const FACEBOOK_URL =
    process.env.NEXT_PUBLIC_FACEBOOK_URL ||
    'https://www.facebook.com/groups/715213372162917/';

const LINK =
    'inline-flex min-h-11 items-center text-on-dark-muted hover:text-on-dark';

const Footer = () => (
    <footer className='bg-ink px-4 py-4 text-center text-sm text-on-dark-muted sm:px-6'>
        <ul className='flex flex-wrap items-center justify-center gap-x-5'>
            <li>
                <Link href={ROUTES.home} className={LINK}>
                    {txt.title}
                </Link>
            </li>
            <li>
                <Link href={ROUTES.privacy} className={LINK}>
                    {txt.footer.privacy}
                </Link>
            </li>
            <li>
                <Link href={ROUTES.terms} className={LINK}>
                    {txt.footer.terms}
                </Link>
            </li>
            <li>
                <a
                    href={FACEBOOK_URL}
                    target='_blank'
                    rel='noopener noreferrer'
                    className={LINK}
                >
                    {txt.home.facebook}&nbsp;<span aria-hidden>↗</span>
                </a>
            </li>
        </ul>
        <p className='flex flex-wrap items-center justify-center gap-x-2 text-[13px]'>
            <span suppressHydrationWarning>
                © {new Date().getFullYear()} {founder}. {txt.footer.rights}.
            </span>
            <span>
                {txt.footer.builtBy}:{' '}
                {creators.map((creator, index) => (
                    <span key={creator.name}>
                        {index > 0 && ', '}
                        <a
                            href={creator.github}
                            target='_blank'
                            rel='noopener noreferrer'
                            className={LINK}
                        >
                            {creator.name}
                        </a>
                    </span>
                ))}
            </span>
        </p>
    </footer>
);

export default Footer;

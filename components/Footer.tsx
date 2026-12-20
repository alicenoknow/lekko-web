import Link from 'next/link';
import { FaFacebook } from 'react-icons/fa';
import { ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';

const FACEBOOK_URL =
    process.env.NEXT_PUBLIC_FACEBOOK_URL ||
    'https://www.facebook.com/groups/715213372162917/';

const LINK =
    'inline-flex min-h-11 items-center text-on-dark-muted hover:text-on-dark';

const Footer = () => (
    <footer className='flex flex-wrap items-center justify-center gap-x-6 bg-ink px-4 py-2 text-center text-[13px] text-on-dark-muted sm:justify-between sm:px-6'>
        <ul className='flex flex-wrap items-center justify-center gap-x-5 sm:order-2'>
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
                    aria-label={txt.home.facebook}
                    className={`${LINK} min-w-11 justify-center`}
                >
                    <FaFacebook aria-hidden className='size-5' />
                </a>
            </li>
        </ul>
        <p suppressHydrationWarning>
            © {new Date().getFullYear()} {txt.title}. {txt.footer.rights}.
        </p>
    </footer>
);

export default Footer;

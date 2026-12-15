import Link from 'next/link';

export interface PillOption {
    href: string;
    label: string;
    active?: boolean;
    external?: boolean;
}

interface Props {
    /** Names the group for screen readers. */
    label: string;
    options: readonly PillOption[];
    className?: string;
}

const BASE =
    'inline-flex min-h-11 items-center rounded-full px-4 text-sm hover:no-underline';

/** Row of rounded filter links; the active one is filled. */
export default function FilterPills({ label, options, className = '' }: Props) {
    return (
        <nav aria-label={label} className={className}>
            <ul className='flex flex-wrap gap-2'>
                {options.map(({ href, label: text, active, external }) => (
                    <li key={href}>
                        {external ? (
                            <a
                                href={href}
                                target='_blank'
                                rel='noopener noreferrer'
                                className={`${BASE} border border-line bg-surface text-fg hover:border-fg`}
                            >
                                {text} <span aria-hidden>&nbsp;↗</span>
                            </a>
                        ) : (
                            <Link
                                href={href}
                                aria-current={active ? 'true' : undefined}
                                className={`${BASE} ${
                                    active
                                        ? 'bg-pill text-on-pill hover:text-on-pill'
                                        : 'border border-line bg-surface text-fg hover:border-fg'
                                }`}
                            >
                                {text}
                            </Link>
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    );
}

import Image from 'next/image';
import Flag from 'react-world-flags';
import { athleticsFlagCode, COUNTRIES } from '@/lib/countries';

// Public-domain flags from Wikimedia Commons:
// File:Flag of the Soviet Union.svg and File:Flag of the German Democratic Republic.svg.
const HISTORICAL_FLAGS: Record<string, { src: string; name: string }> = {
    URS: { src: '/flags/urs.png', name: 'ZSRR' },
    GDR: { src: '/flags/gdr.png', name: 'NRD' },
};

const FLAG_STYLE =
    'h-3.5 w-5 shrink-0 rounded-[2px] object-cover ring-1 ring-fg/15';

export default function RankingCountry({ code }: { code: string }) {
    const historical = HISTORICAL_FLAGS[code];
    const flagCode = athleticsFlagCode(code);

    return (
        <span
            className='inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted'
            title={historical?.name ?? COUNTRIES[flagCode] ?? code}
        >
            {historical ? (
                <Image
                    src={historical.src}
                    width={20}
                    height={14}
                    alt=''
                    unoptimized
                    className={FLAG_STYLE}
                />
            ) : (
                <Flag code={flagCode} alt='' className={FLAG_STYLE} />
            )}
            {code}
        </span>
    );
}

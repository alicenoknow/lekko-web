import { txt } from '@/nls/texts';

interface Props {
    maxPoints?: number;
    grantedPoints?: number;
    adminView?: boolean;
    noBackground?: boolean;
}

const t = txt.typerPage;

/** Points chip: granted out of max once scored, otherwise what is at stake. */
export default function Points({
    maxPoints,
    grantedPoints,
    adminView,
    noBackground,
}: Props) {
    const text =
        !adminView && grantedPoints !== undefined
            ? maxPoints !== undefined
                ? t.pointsGot
                      .replace('{points}', String(grantedPoints))
                      .replace('{max}', String(maxPoints))
                : t.pointsShort.replace('{points}', String(grantedPoints))
            : adminView
              ? t.pointsShort.replace('{points}', String(maxPoints ?? 0))
              : t.pointsMax.replace('{points}', String(maxPoints ?? 0));
    return (
        <span
            className={`inline-block rounded-md text-sm font-bold whitespace-nowrap ${
                noBackground ? '' : 'on-lime px-2.5 py-1.5'
            }`}
        >
            {text}
        </span>
    );
}

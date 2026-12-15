interface Props {
    /** Short month name, e.g. "lut". */
    month: string;
    day: string | number;
    /** Highlights championship events. */
    accent?: boolean;
}

export default function DateTile({ month, day, accent }: Props) {
    return (
        <div
            className={`w-[60px] flex-none rounded-lg py-2 text-center ${accent ? 'bg-accent text-on-dark' : 'bg-ground'}`}
        >
            <div className='text-xs uppercase'>{month}</div>
            <div className='text-xl font-bold'>{day}</div>
        </div>
    );
}

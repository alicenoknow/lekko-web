import Points from './Points';

interface Props {
    content: string;
    maxPoints: number;
    points: number | undefined;
    adminView?: boolean;
}

export default function QuestionHeader({ content, maxPoints, points, adminView }: Props) {
    return (
        <div className='flex flex-wrap items-start justify-between gap-x-4 gap-y-2 text-left'>
            <h2 className='min-w-0 flex-[999_1_260px] text-xl leading-snug'>
                {content}
            </h2>
            <div className='shrink-0'>
                <Points
                    maxPoints={maxPoints}
                    {...(adminView ? { adminView: true } : {})}
                    {...(!adminView && points !== undefined ? { grantedPoints: points } : {})}
                />
            </div>
        </div>
    );
}

import React from 'react';
import Avatar from './Avatar';
import Points from '../questions/common/Points';

interface Props {
    index: number;
    username: string;
    points: number;
    isCurrentUser?: boolean;
}

function UserRank({ index, username, points, isCurrentUser = false }: Props) {
    return (
        <div
            className={`flex flex-row items-center justify-between gap-4 rounded-xl border border-light-gray p-5 ${
                isCurrentUser ? 'bg-accent-light/70' : 'bg-white'
            }`}
        >
            <div className='flex flex-row items-center gap-4'>
                <span className='w-8 text-center text-lg font-bold text-primary-dark'>
                    {index}.
                </span>
                <Avatar username={username} size={36} />
                <span className='text-lg font-bold text-primary-dark'>
                    {username}
                </span>
            </div>
            <Points grantedPoints={points} noBackground />
        </div>
    );
}

export default React.memo(UserRank);

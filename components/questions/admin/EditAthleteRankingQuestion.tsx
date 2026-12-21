'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AthleteRankingQuestion } from '@/types/questions';
import { AthleteRankingAnswerContent } from '@/types/answers';
import AthleteSearchBar from '@/components/forms/AthleteSearchBar';
import AthleteLabel from '@/components/forms/AthleteLabel';
import CorrectAnswer from '../common/CorrectAnswer';
import { RANKING } from '@/lib/ranking';
import { txt } from '@/nls/texts';
import { FaArrowDown, FaArrowUp, FaTimes } from 'react-icons/fa';

interface Props {
    question: AthleteRankingQuestion;
    onAnswerChanged: (content: AthleteRankingAnswerContent) => void;
}

const pad = (arr: number[]) =>
    [...arr, ...Array<null>(3 - arr.length).fill(null)] as (number | null)[];

export default function EditAthleteRankingQuestion({
    question,
    onAnswerChanged,
}: Props) {
    const [selectedIds, setSelectedIds] = useState<(number | null)[]>(() => {
        const a = question.correct_answer;
        if (a?.athlete_id_one && a?.athlete_id_two && a?.athlete_id_three) {
            return [a.athlete_id_one, a.athlete_id_two, a.athlete_id_three];
        }
        return [null, null, null];
    });

    const filledIds = useMemo(
        () => selectedIds.filter((x): x is number => x !== null),
        [selectedIds]
    );

    const handleAdd = useCallback((id: number | null) => {
        if (!id) return;
        setSelectedIds((prev) => {
            const filled = prev.filter((x): x is number => x !== null);
            if (filled.length >= 3) return prev;
            return pad([...filled, id]);
        });
    }, []);

    const handleRemove = useCallback((index: number) => {
        setSelectedIds((prev) => {
            const filled = prev.filter((x): x is number => x !== null);
            filled.splice(index, 1);
            return pad(filled);
        });
    }, []);

    const handleMoveUp = useCallback((index: number) => {
        if (index === 0) return;
        setSelectedIds((prev) => {
            const filled = prev.filter((x): x is number => x !== null);
            [filled[index - 1], filled[index]] = [
                filled[index]!,
                filled[index - 1]!,
            ];
            return pad(filled);
        });
    }, []);

    const handleMoveDown = useCallback((index: number) => {
        setSelectedIds((prev) => {
            const filled = prev.filter((x): x is number => x !== null);
            if (index >= filled.length - 1) return prev;
            [filled[index + 1], filled[index]] = [
                filled[index]!,
                filled[index + 1]!,
            ];
            return pad(filled);
        });
    }, []);

    useEffect(() => {
        const [one, two, three] = selectedIds;
        if (one && two && three) {
            onAnswerChanged({
                athlete_id_one: one,
                athlete_id_two: two,
                athlete_id_three: three,
            });
        }
    }, [selectedIds, onAnswerChanged]);

    return (
        <CorrectAnswer>
            <div className='flex flex-col gap-4'>
                <AthleteSearchBar
                    selected={null}
                    excludeIds={filledIds}
                    onSelect={handleAdd}
                    disabled={filledIds.length >= 3}
                    showPlaceholder={false}
                    inlineResults
                />
                <div className='flex flex-col gap-2'>
                    {[0, 1, 2].map((index) => {
                        const id = filledIds[index] ?? null;
                        return id ? (
                            <div
                                key={id}
                                className='flex min-h-[64px] items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2'
                            >
                                <div className='flex flex-col'>
                                    <button
                                        onClick={() => handleMoveUp(index)}
                                        disabled={index === 0}
                                        className='flex size-11 items-center justify-center rounded text-muted-2 hover:text-fg disabled:opacity-20'
                                        aria-label={txt.questions.moveUp}
                                    >
                                        <FaArrowUp size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleMoveDown(index)}
                                        disabled={
                                            index === filledIds.length - 1
                                        }
                                        className='flex size-11 items-center justify-center rounded text-muted-2 hover:text-fg disabled:opacity-20'
                                        aria-label={txt.questions.moveDown}
                                    >
                                        <FaArrowDown size={16} />
                                    </button>
                                </div>
                                <div className='flex-1'>
                                    <AthleteLabel
                                        selected={id}
                                        emoji={RANKING[index]!}
                                        compact
                                    />
                                </div>
                                <button
                                    onClick={() => handleRemove(index)}
                                    className='flex size-11 flex-shrink-0 items-center justify-center rounded text-muted-2 hover:text-err-2'
                                    aria-label={txt.questions.delete}
                                >
                                    <FaTimes size={16} />
                                </button>
                            </div>
                        ) : (
                            <div
                                key={`empty-${index}`}
                                className='flex min-h-[64px] items-center gap-3 rounded-lg border-2 border-dashed border-line px-3 py-3 opacity-40'
                            >
                                <div className='w-3' />
                                <span className='text-2xl'>
                                    {RANKING[index]}
                                </span>
                                <div className='flex-1 border-t-2 border-dashed border-line' />
                            </div>
                        );
                    })}
                </div>
            </div>
        </CorrectAnswer>
    );
}

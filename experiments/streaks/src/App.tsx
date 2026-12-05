import { useEffect, useRef, useState } from 'react';
import { createExperience, type Stats } from './engine/engine.ts';
import { defaultParams, type Params } from './engine/params.ts';
import { DebugPanel } from './ui/DebugPanel.tsx';

export function App() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    // One mutable settings object shared with the engine; the panel edits it in place.
    const params = useRef<Params>(defaultParams()).current;
    const [stats, setStats] = useState<Stats | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [panel, setPanel] = useState(() =>
        new URLSearchParams(location.search).has('debug')
    );

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        let cancelled = false;
        let destroy: (() => void) | undefined;
        createExperience(canvas, params, {
            onStats: setStats,
            onError: (e) =>
                setError(e instanceof Error ? e.message : String(e)),
        }).then(
            (experience) => {
                if (cancelled) experience.destroy();
                else destroy = () => experience.destroy();
            },
            (e: unknown) => {
                if (!cancelled)
                    setError(e instanceof Error ? e.message : String(e));
            }
        );
        return () => {
            cancelled = true;
            destroy?.();
        };
    }, [params]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (
                e.target instanceof HTMLInputElement ||
                e.target instanceof HTMLSelectElement
            )
                return;
            if (e.key === 'd' || e.key === 'D') setPanel((open) => !open);
            if (e.key === 'p' || e.key === 'P') params.paused = !params.paused;
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [params]);

    return (
        <main className='stage'>
            <canvas
                ref={canvasRef}
                className='canvas'
                aria-label='Long-exposure night race, generated in real time'
            />
            <header className='caption'>
                <span className='mark'>lekko</span>
                <span className='line'>ekspozycja · 1/∞ s</span>
            </header>
            <p className='hint'>przytrzymaj lub przewiń, by przyspieszyć</p>
            {error && (
                <div className='fallback' role='alert'>
                    <p>Ta wizualizacja wymaga WebGPU.</p>
                    <p className='detail'>{error}</p>
                </div>
            )}
            <button
                className='toggle'
                type='button'
                onClick={() => setPanel((open) => !open)}
                aria-expanded={panel}
            >
                {panel ? 'zamknij' : 'parametry'}
            </button>
            {panel && <DebugPanel params={params} stats={stats} />}
        </main>
    );
}

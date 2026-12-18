import { useReducer } from 'react';
import type { Stats } from '../engine/engine.ts';
import {
    defaultParams,
    palettes,
    type PaletteName,
    type Params,
} from '../engine/params.ts';

type NumberKey = {
    [K in keyof Params]: Params[K] extends number ? K : never;
}[keyof Params];

const sliders: {
    key: NumberKey;
    label: string;
    min: number;
    max: number;
    step: number;
}[] = [
    { key: 'speed', label: 'speed', min: 0, max: 3, step: 0.01 },
    { key: 'shutter', label: 'shutter (s)', min: 0, max: 0.8, step: 0.005 },
    { key: 'trail', label: 'light trail (s)', min: 0, max: 4, step: 0.05 },
    {
        key: 'persistence',
        label: 'trail persistence',
        min: 0,
        max: 0.98,
        step: 0.01,
    },
    { key: 'bloom', label: 'bloom', min: 0, max: 0.6, step: 0.01 },
    { key: 'exposure', label: 'exposure', min: 0.2, max: 3, step: 0.01 },
    {
        key: 'cameraHeight',
        label: 'camera height (m)',
        min: 0.15,
        max: 8,
        step: 0.05,
    },
    {
        key: 'cameraLane',
        label: 'camera across track',
        min: -0.4,
        max: 1.4,
        step: 0.01,
    },
    {
        key: 'cameraLead',
        label: 'camera lead (m)',
        min: -70,
        max: 30,
        step: 0.5,
    },
    {
        key: 'density',
        label: 'particle density',
        min: 0.02,
        max: 1,
        step: 0.01,
    },
    { key: 'zoomBurst', label: 'zoom burst', min: 0, max: 1.5, step: 0.01 },
    { key: 'shake', label: 'handheld shake', min: 0, max: 3, step: 0.01 },
    { key: 'aperture', label: 'aperture (dof)', min: 0, max: 2, step: 0.01 },
    { key: 'haze', label: 'haze', min: 0, max: 2, step: 0.01 },
    { key: 'grain', label: 'grain', min: 0, max: 2, step: 0.01 },
    { key: 'aberration', label: 'aberration', min: 0, max: 2, step: 0.01 },
];

export function DebugPanel({
    params,
    stats,
}: {
    params: Params;
    stats: Stats | null;
}) {
    // The engine reads `params` directly; this only re-renders the controls.
    const [, refresh] = useReducer((n: number) => n + 1, 0);
    const set = <K extends keyof Params>(key: K, value: Params[K]) => {
        params[key] = value;
        refresh();
    };

    return (
        <aside className='panel' aria-label='Debug parameters'>
            <div className='stats'>
                {stats ? (
                    <>
                        <span>{stats.fps.toFixed(0)} fps</span>
                        <span>
                            {stats.width}×{stats.height} (
                            {Math.round(stats.scale * 100)}%)
                        </span>
                        <span>
                            {stats.gpuMs !== undefined
                                ? `${stats.gpuMs.toFixed(1)} ms gpu`
                                : 'gpu —'}
                        </span>
                        <span>push {(stats.intensity * 100).toFixed(0)}</span>
                    </>
                ) : (
                    <span>starting…</span>
                )}
            </div>
            {sliders.map(({ key, label, min, max, step }) => (
                <label key={key} className='row'>
                    <span className='name'>{label}</span>
                    <input
                        type='range'
                        min={min}
                        max={max}
                        step={step}
                        value={params[key]}
                        onChange={(e) => set(key, Number(e.target.value))}
                    />
                    <span className='value'>
                        {params[key].toFixed(step < 0.05 ? 2 : 1)}
                    </span>
                </label>
            ))}
            <label className='row'>
                <span className='name'>palette</span>
                <select
                    value={params.palette}
                    onChange={(e) =>
                        set('palette', e.target.value as PaletteName)
                    }
                >
                    {Object.keys(palettes).map((name) => (
                        <option key={name} value={name}>
                            {name}
                        </option>
                    ))}
                </select>
            </label>
            <div className='actions'>
                <button
                    type='button'
                    onClick={() => set('paused', !params.paused)}
                >
                    {params.paused ? 'resume' : 'pause'}
                </button>
                <button
                    type='button'
                    onClick={() => {
                        Object.assign(params, defaultParams());
                        refresh();
                    }}
                >
                    reset
                </button>
            </div>
            <p className='keys'>
                hold / wheel / space: accelerate · p: pause · d: panel
            </p>
        </aside>
    );
}

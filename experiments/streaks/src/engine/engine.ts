/**
 * The web host: a WebGPU device, a canvas surface that follows its layout, input, the scene and
 * the frame loop, and everything torn down again on `destroy`.
 */
import { frames } from '@typegpu/kit';
import * as web from '@typegpu/kit/web';
import { tgpu } from 'typegpu';
import { createInput } from './input.ts';
import type { Params } from './params.ts';
import { createScene, type Stats } from './scene.ts';

export type { Stats } from './scene.ts';

export interface Experience {
    destroy(): void;
}

export async function createExperience(
    canvas: HTMLCanvasElement,
    params: Params,
    hooks: {
        onStats?: (stats: Stats) => void;
        onError?: (error: unknown) => void;
    } = {}
): Promise<Experience> {
    if (!navigator.gpu)
        throw new Error('WebGPU is not supported by this browser.');
    const root = await tgpu.init({
        adapter: { powerPreference: 'high-performance' },
        device: { optionalFeatures: ['timestamp-query'] },
    });

    const surface = web.surface(root, canvas, { maxPixelRatio: 2 });
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motionQuery.matches;
    const onMotion = () => {
        reduced = motionQuery.matches;
    };
    motionQuery.addEventListener('change', onMotion);
    const input = createInput(canvas, { reducedMotion: () => reduced });

    const release = () => {
        input.destroy();
        motionQuery.removeEventListener('change', onMotion);
        surface.destroy();
        root.destroy();
    };

    let scene: Awaited<ReturnType<typeof createScene>>;
    try {
        scene = await createScene(root, surface, {
            params,
            input,
            reducedMotion: () => reduced,
            // Dense screens start lower; adaptive resolution takes it from there.
            scale: (window.devicePixelRatio || 1) > 1.5 ? 0.625 : 0.875,
            ...(hooks.onStats ? { onStats: hooks.onStats } : {}),
        });
    } catch (error) {
        release();
        throw error;
    }

    const loop = frames.create(root, (frame) => scene.frame(frame));
    const animation = frames.animate(loop, {
        surface,
        onError: (error) => hooks.onError?.(error),
    });

    let destroyed = false;
    root.device.lost.then((info) => {
        if (!destroyed)
            hooks.onError?.(new Error(`GPU device lost: ${info.message}`));
    });

    return {
        destroy() {
            destroyed = true;
            animation.destroy();
            loop.destroy();
            scene.destroy();
            release();
        },
    };
}

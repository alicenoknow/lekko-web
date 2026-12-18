/**
 * The lens and the print: depth of field, selective bloom, tone mapping, lateral colour fringing,
 * split toning and film grain, built from TypeGPU Kit's post-processing modules.
 */
import {
    bloom,
    dof,
    finish,
    tone,
    type CameraBase,
    type Depth,
    type post,
} from '@typegpu/kit';
import { randf } from '@typegpu/noise';
import { d, std, type TgpuRoot } from 'typegpu';

const Grade = d.struct({
    time: d.f32,
    grain: d.f32,
    aberration: d.f32,
    pad: d.f32,
});

export function createLook(
    root: TgpuRoot,
    view: CameraBase,
    options: {
        format: GPUTextureFormat;
        source: post.Rendered;
        depth: () => Depth;
    }
) {
    const blur = dof.create(root, view, {
        source: options.source,
        depth: options.depth,
        rings: 2,
        settings: { focus: 20, aperture: 0.03, limit: 0.012 },
    });
    // Only what burns past the threshold glows: lamp heads, runner cores, the boards.
    const glow = bloom.create(root, {
        source: blur,
        levels: 6,
        settings: { threshold: 1.6, knee: 0.7, spread: 1.1 },
    });

    const gradeState = { time: 0, grain: 0.5, aberration: 0.5, pad: 0 };
    const grading = root.createUniform(Grade, gradeState);

    const grade = (color: d.v3f, uv: d.v2f) => {
        'use gpu';
        // Lateral chromatic aberration, growing towards the corners like a fast wide lens.
        const fromCenter = uv - 0.5;
        const shift =
            fromCenter * std.length(fromCenter) * 0.014 * grading.$.aberration;
        let c = d.vec3f(
            finish.picture(uv + shift).x,
            color.y,
            finish.picture(uv - shift).z
        );

        // Split toning: blue-green shadows, slightly warm highlights.
        const lum = tone.luminance(c);
        const shadows = c * d.vec3f(0.9, 0.98, 1.12);
        const highlights = c * d.vec3f(1.05, 1.0, 0.93);
        c = std.mix(shadows, highlights, std.smoothstep(0.08, 0.65, lum));

        // Grain, strongest in the midtones as on negative film.
        randf.seed3(d.vec3f(uv * 1931.7, grading.$.time));
        const n = randf.sample() + randf.sample() - 1;
        const midtones = 1 - std.abs(lum * 2 - 1);
        c = c + n * grading.$.grain * (0.012 + 0.05 * midtones);
        return std.max(c, d.vec3f(0));
    };

    const final = finish.create(root, {
        format: options.format,
        source: blur,
        glow,
        tone: tone.aces,
        grade,
        settings: {
            exposure: 1,
            vignette: 0.5,
            dither: 1,
            glowIntensity: 0.08,
        },
    });

    return {
        blur,
        glow,
        final,
        initAsync: () =>
            Promise.all([
                blur.initAsync(),
                glow.initAsync(),
                final.initAsync(),
            ]),
        update(values: {
            time: number;
            grain: number;
            aberration: number;
            exposure: number;
            bloom: number;
            focus: number;
            aperture: number;
        }) {
            gradeState.time = values.time % 1000;
            gradeState.grain = values.grain;
            gradeState.aberration = values.aberration;
            grading.write(gradeState);
            final.settings.patch({
                exposure: values.exposure,
                glowIntensity: values.bloom,
            });
            blur.settings.patch({
                focus: values.focus,
                aperture: values.aperture,
            });
        },
        destroy() {
            blur.destroy();
            glow.destroy();
            grading.buffer.destroy();
        },
    };
}

export type Look = ReturnType<typeof createLook>;

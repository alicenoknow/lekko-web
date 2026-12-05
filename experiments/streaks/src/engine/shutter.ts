/**
 * Exposure of the surfaces, and the film that keeps what it saw.
 *
 * Surfaces (track, boards, stands, sky) are smeared by the camera's own motion: each pixel is
 * reconstructed in the world from depth and re-projected through the camera keys written for the
 * open shutter, and the picture is gathered along that path. This is directional blur that follows
 * the actual camera travel, rotation, banking and zoom, never a blanket blur. Streaks, which already
 * carry their motion, are added on top.
 *
 * The result then lands on "film": a ping-pong pair of textures where each frame keeps the brighter
 * of itself and a fading copy of what came before, like stacking exposures in lighten mode.
 */
import {
    memo,
    targets,
    type Depth,
    type Frame,
    type post,
    type SizeSource,
} from '@typegpu/kit';
import { randf } from '@typegpu/noise';
import { common, d, std, tgpu, type TgpuRoot } from 'typegpu';
import { KEYS, type Uniforms } from './uniforms.ts';

type Float = post.FloatTexture;
type DepthTex = Depth;

const Settings = d.struct({
    /** Fraction of the previous film each frame keeps. */
    retain: d.f32,
    /** Samples along the camera path per pixel. */
    taps: d.u32,
    /** Distance used for pixels with no surface (sky), metres. */
    skyDistance: d.f32,
    frame: d.f32,
});

const layout = tgpu.bindGroupLayout({
    surfaces: { texture: d.texture2d(d.f32) },
    depth: { texture: d.textureDepth2d() },
    streaks: { texture: d.texture2d(d.f32) },
    previous: { texture: d.texture2d(d.f32) },
    sampler: { sampler: 'filtering' },
});

export interface ShutterSources {
    surfaces: () => Float;
    depth: () => DepthTex;
    streaks: () => Float;
}

export function createShutter(
    root: TgpuRoot,
    size: SizeSource,
    uniforms: Uniforms,
    sources: ShutterSources
) {
    const film = targets.create(root, size, {
        a: { format: 'rgba16float', sampled: true },
        b: { format: 'rgba16float', sampled: true },
    });
    const state = { retain: 0, taps: 12, skyDistance: 900, frame: 0 };
    const settings = root.createUniform(Settings, state);
    const sampler = root.createSampler({
        minFilter: 'linear',
        magFilter: 'linear',
        addressModeU: 'clamp-to-edge',
        addressModeV: 'clamp-to-edge',
    });
    const exposure = uniforms.exposure;

    const fragment = tgpu.fragmentFn({
        in: { uv: d.vec2f, pos: d.builtin.position },
        out: d.vec4f,
    })(({ uv, pos }) => {
        'use gpu';
        const dims = std.textureDimensions(layout.$.depth);
        const texel = d.vec2i(std.min(d.vec2u(pos.xy), dims - d.vec2u(1)));
        const depth = std.textureLoad(layout.$.depth, texel, 0);
        const ndc = d.vec2f(uv.x * 2 - 1, 1 - uv.y * 2);

        // Where this pixel is in the world.
        let point = d.vec3f();
        if (depth >= 0.999999) {
            const far = exposure.$.invViewProj * d.vec4f(ndc, 1, 1);
            const dir = std.normalize(far.xyz / far.w - exposure.$.eye);
            point = exposure.$.eye + dir * settings.$.skyDistance;
        } else {
            const h = exposure.$.invViewProj * d.vec4f(ndc, depth, 1);
            point = h.xyz / h.w;
        }

        // Gather along where that point sat on the film while the shutter was open.
        randf.seed3(d.vec3f(pos.xy, settings.$.frame));
        const jitter = randf.sample();
        const count = settings.$.taps;
        let sum = d.vec3f();
        for (let i = d.u32(0); i < count; i++) {
            const f = (d.f32(i) + jitter) / d.f32(count);
            const kf = f * (KEYS - 1);
            const k0 = d.u32(std.floor(kf));
            const k1 = std.min(k0 + 1, d.u32(KEYS - 1));
            const a = exposure.$.keys[k0] * d.vec4f(point, 1);
            const b = exposure.$.keys[k1] * d.vec4f(point, 1);
            const c = std.mix(a, b, kf - std.floor(kf));
            let at = d.vec2f(uv);
            if (c.w > 0.05) {
                at = d.vec2f((c.x / c.w) * 0.5 + 0.5, 0.5 - (c.y / c.w) * 0.5);
            }
            sum += std.textureSampleLevel(
                layout.$.surfaces,
                layout.$.sampler,
                at,
                0
            ).xyz;
        }
        const surfaces = sum / d.f32(count);
        const streaks = std.textureSampleLevel(
            layout.$.streaks,
            layout.$.sampler,
            uv,
            0
        ).xyz;
        const current = surfaces + streaks;

        const previous = std.textureSampleLevel(
            layout.$.previous,
            layout.$.sampler,
            uv,
            0
        ).xyz;
        const kept = std.max(current, previous * settings.$.retain);
        return d.vec4f(kept, 1);
    });

    const pipeline = root.createRenderPipeline({
        vertex: common.fullScreenTriangle,
        fragment,
        targets: { format: 'rgba16float' },
    });

    // Rebuilt only when a texture is replaced; the film's pair changes together, so `a` stands for both.
    const bound = memo(
        (surfaces: Float, depth: DepthTex, streaks: Float, a: Float) => {
            const b = film.textures.b;
            return [
                pipeline.with(
                    root.createBindGroup(layout, {
                        surfaces,
                        depth,
                        streaks,
                        previous: b,
                        sampler,
                    })
                ),
                pipeline.with(
                    root.createBindGroup(layout, {
                        surfaces,
                        depth,
                        streaks,
                        previous: a,
                        sampler,
                    })
                ),
            ];
        }
    );

    let index = 0;
    let valid = false;
    const output = { colorAttachments: { view: film.views.a } };

    return {
        settings,
        initAsync: () => pipeline.initAsync(),
        /** The film as last exposed, for depth of field and bloom to read. */
        get output() {
            return index === 0 ? film.textures.a : film.textures.b;
        },
        /** Forget the previous exposure, after a cut or a resize. */
        reset() {
            valid = false;
        },
        record(
            frame: Frame,
            values: { persistence: number; taps: number; dt: number }
        ) {
            if (film.fit()) valid = false;
            // Frame-rate independent: `persistence` is what survives one 60 Hz frame.
            state.retain = valid
                ? Math.pow(values.persistence, values.dt * 60)
                : 0;
            state.taps = values.taps;
            state.frame = (state.frame + 1) % 4096;
            settings.write(state);

            index = 1 - index;
            output.colorAttachments.view =
                index === 0 ? film.views.a : film.views.b;
            const pass = frame.encoder.beginRenderPass(output);
            pass.setPipeline(
                bound(
                    sources.surfaces(),
                    sources.depth(),
                    sources.streaks(),
                    film.textures.a
                )[index]!
            );
            pass.draw(3);
            pass.end();
            valid = true;
        },
        destroy() {
            film.destroy();
            settings.buffer.destroy();
        },
    };
}

export type Shutter = ReturnType<typeof createShutter>;

/**
 * Light streaks: the analytic shutter.
 *
 * A long exposure records every place a light was while the shutter stayed open, as seen from every
 * place the camera was. Each light here is drawn as one ribbon of SAMPLES points: the point at
 * shutter fraction f is the light's position f·shutter seconds ago, projected through the camera as
 * it was at that moment (interpolated from KEYS matrices the rig writes). So runner motion, camera
 * travel, banking, handheld shake and zoom bursts all bend the streak the way they would on film,
 * and a light that moves with the camera stays sharp while the stadium smears.
 *
 * Two kinds of light share the pipeline: runner particles (simulated on the GPU) and the stadium's
 * fixed lamps (floodlight banks and roof lights), which only streak through camera motion.
 */
import { d, std, tgpu, type TgpuRenderPass, type TgpuRoot } from 'typegpu';
import type { Particles } from './particles.ts';
import {
    OUTER,
    paramAtGpu,
    perimeterGpu,
    pointAt,
    pointAtGpu,
} from './track.ts';
import { KEYS, type Uniforms } from './uniforms.ts';

const SAMPLES = 28;
const VERTICES = SAMPLES * 2;

export const Lamp = d.struct({
    position: d.vec3f,
    power: d.f32,
    color: d.vec3f,
    size: d.f32,
});

const StreakSettings = d.struct({
    /** Particles drawn; instances above it are lamps. */
    particleCount: d.f32,
    /** Brightness of the sharp bead a light leaves where the shutter closes (rear-curtain look). */
    bead: d.f32,
    /** How strongly fast-moving streaks thin out, as film exposure spreads over their length. */
    spread: d.f32,
    lampGain: d.f32,
    /** Seconds of a runner's path its light trail covers, independent of the shutter. */
    trail: d.f32,
});

function stadiumLamps() {
    const lamps: d.Infer<typeof Lamp>[] = [];
    let seed = 7;
    const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    const xz = [0, 0];

    // Floodlight banks along the roof's inner edge, as tight grids of hot heads.
    const banks = 16;
    for (let b = 0; b < banks; b++) {
        const t = (b + 0.5 + (rand() - 0.5) * 0.3) * (4 / banks);
        const r = OUTER + 26;
        const cool = rand() < 0.8;
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 2; j++) {
                pointAt(r + j * 0.9, t + (i - 1.5) * 0.0055, xz);
                const warmth = cool ? 0.0 : 0.35;
                lamps.push({
                    position: d.vec3f(
                        xz[0]!,
                        38.5 + j * 1.0 + rand() * 0.2,
                        xz[1]!
                    ),
                    power: 7 + rand() * 9,
                    color: d.vec3f(
                        0.85 + warmth * 0.15,
                        0.9 - warmth * 0.1,
                        1.0 - warmth * 0.45
                    ),
                    size: 0.55 + rand() * 0.2,
                });
            }
        }
    }
    // A thin necklace of small lights along the roof rim, irregular in spacing and brightness.
    for (let i = 0; i < 180; i++) {
        const t = (i + rand() * 0.6) * (4 / 180);
        pointAt(OUTER + 24.5, t, xz);
        lamps.push({
            position: d.vec3f(xz[0]!, 37.2 + rand() * 0.3, xz[1]!),
            power: 1.2 + rand() * rand() * 6,
            color: d.vec3f(1.0, 0.92 - rand() * 0.15, 0.78 - rand() * 0.25),
            size: 0.22,
        });
    }
    // Warm concourse lights low in the stands.
    for (let i = 0; i < 70; i++) {
        const t = (i + rand()) * (4 / 70);
        pointAt(OUTER + 18 + rand() * 4, t, xz);
        lamps.push({
            position: d.vec3f(xz[0]!, 9 + rand() * 4, xz[1]!),
            power: 0.8 + rand() * 2,
            color: d.vec3f(1.0, 0.6, 0.28),
            size: 0.3,
        });
    }
    return lamps;
}

export function createStreaks(
    root: TgpuRoot,
    uniforms: Uniforms,
    particles: Particles
) {
    const lampData = stadiumLamps();
    const LAMPS = lampData.length;
    const lamps = root.createReadonly(d.arrayOf(Lamp, LAMPS), lampData);
    const settings = root.createUniform(StreakSettings, {
        particleCount: 0,
        bead: 1.4,
        spread: 0.55,
        lampGain: 1,
        trail: 1,
    });
    const exposure = uniforms.exposure;
    const world = uniforms.world;
    // The vertex stage may only read storage, so it gets a read-only view of the same buffer.
    const store = particles.particles.buffer.as('readonly');

    /** Where light `index` was a fraction `f` of the shutter ago, and the arc it travelled along. */
    const sourceAt = (index: number, f: number) => {
        'use gpu';
        let pos = d.vec4f();
        if (d.f32(index) < settings.$.particleCount) {
            const p = store.$[index];
            const len = perimeterGpu(p.lane);
            const s =
                p.phase * len -
                p.speed * std.max(settings.$.trail, exposure.$.shutter) * f;
            // Organic sway across the lane and a stride bob, both anchored to the ground they cover.
            const sway =
                std.sin(s * 0.11 + p.seed * 40) * 0.05 +
                std.sin(s * 0.37 + p.seed * 17) * 0.012;
            const bob = std.sin(s * 2.55 + p.seed * 90) * 0.01 * p.height;
            const r = p.lane + sway;
            const xz = pointAtGpu(r, paramAtGpu(r, s));
            pos = d.vec4f(xz.x, p.height + bob, xz.y, s);
        } else {
            const lamp =
                lamps.$[d.u32(d.f32(index) - settings.$.particleCount)];
            pos = d.vec4f(lamp.position, 0);
        }
        return pos;
    };

    /** Projects a world point through the camera as it was a fraction `f` of the shutter ago. */
    const projectAt = (p: d.v3f, f: number) => {
        'use gpu';
        const kf = std.clamp(f, 0, 1) * (KEYS - 1);
        const k0 = d.u32(std.floor(kf));
        const k1 = std.min(k0 + 1, d.u32(KEYS - 1));
        const a = exposure.$.keys[k0] * d.vec4f(p, 1);
        const b = exposure.$.keys[k1] * d.vec4f(p, 1);
        return std.mix(a, b, kf - std.floor(kf));
    };

    const toPixels = (c: d.v4f) => {
        'use gpu';
        return (c.xy / std.max(c.w, 0.05)) * exposure.$.resolution * 0.5;
    };

    const vertex = tgpu.vertexFn({
        in: { vid: d.builtin.vertexIndex, iid: d.builtin.instanceIndex },
        out: {
            position: d.builtin.position,
            across: d.f32,
            along: d.f32,
            cap: d.f32,
            arc: d.f32,
            color: d.vec3f,
            pulse: d.f32,
            seed: d.f32,
            lengthPx: d.f32,
            bead: d.f32,
        },
    })(({ vid, iid }) => {
        'use gpu';
        const i = d.f32(vid >>> 1);
        const side = d.f32(vid & d.u32(1)) * 2 - 1;
        const step = 1 / d.f32(SAMPLES - 1);
        const f = i * step;

        const here = sourceAt(iid, f);
        const before = sourceAt(iid, std.max(f - step, 0));
        const after = sourceAt(iid, std.min(f + step, 1));
        const exact = projectAt(here.xyz, f);
        const pxBefore = toPixels(projectAt(before.xyz, std.max(f - step, 0)));
        const pxAfter = toPixels(projectAt(after.xyz, std.min(f + step, 1)));
        // The whole streak, shutter close to shutter open, for a direction that cannot jitter.
        const head = projectAt(sourceAt(iid, 0).xyz, 0);
        const tail = projectAt(sourceAt(iid, 1).xyz, 1);
        const whole = toPixels(tail) - toPixels(head);
        const lengthPx = std.length(whole);

        // Light properties.
        let width = d.f32(0.6);
        let power = d.f32(0);
        let color = d.vec3f(1);
        let pulse = d.f32(0);
        let seed = d.f32(0);
        let beadGain = d.f32(0);
        if (d.f32(iid) < settings.$.particleCount) {
            const p = store.$[iid];
            const index = d.u32(std.floor(p.hue)) % d.u32(5);
            const drift = std.fract(p.hue);
            const base = world.$.palette[index].xyz;
            const next = world.$.palette[(index + 1) % d.u32(5)].xyz;
            color = std.mix(base, next, drift * drift * 0.35);
            width = p.width;
            power = p.power * world.$.palette[index].w;
            pulse = p.pulse;
            seed = p.seed;
            beadGain = settings.$.bead;
        } else {
            const lamp = lamps.$[d.u32(d.f32(iid) - settings.$.particleCount)];
            width = lamp.size;
            power = lamp.power * settings.$.lampGain;
            color = d.vec3f(lamp.color);
            seed = std.fract(lamp.position.x * 0.37 + lamp.position.z * 0.11);
        }

        const depth = std.max(exact.w, 0.05);
        const truePx = (width * exposure.$.focal) / depth;
        const drawPx = std.max(truePx, 1.6) * 2.2;
        // Light thinner than a pixel still exposes the film, but only as much as it covers.
        const coverage = std.min(truePx / std.max(truePx, 1.6), 1);

        // A light that barely moves on the film (one riding along with the camera) would fold its
        // ribbon into a star; straighten short streaks onto the line from head to tail instead.
        let wholeDir = d.vec2f(1, 0);
        if (lengthPx > 0.001) {
            wholeDir = whole / lengthPx;
        }
        const straighten = 1 - std.smoothstep(drawPx, drawPx * 4, lengthPx);
        const clip = std.mix(exact, std.mix(head, tail, f), straighten);
        const local = pxAfter - pxBefore;
        let dir = std.normalize(
            std.mix(local, wholeDir * drawPx, straighten) + wholeDir * 0.001
        );
        if (std.length(local) < drawPx * 0.25) {
            dir = std.normalize(std.mix(dir, wholeDir, 0.85));
        }
        const normal = d.vec2f(-dir.y, dir.x);

        // Film spreads a light's energy over the length it smears across.
        const spread = std.pow(30 / (30 + lengthPx), settings.$.spread);
        const nearFade = std.smoothstep(0.4, 3.0, clip.w);
        const haze = std.exp(-clip.w * exposure.$.haze * 0.0045);

        // Runner trails thin out towards their oldest end, like a fading afterglow.
        const taper = std.mix(
            1,
            0.45,
            (f * beadGain) / std.max(settings.$.bead, 0.001)
        );
        let offset = normal * drawPx * taper * side;
        let cap = d.f32(0);
        if (vid < 2) {
            offset = offset - dir * drawPx;
            cap = -1;
        }
        if (vid >= d.u32(VERTICES - 2)) {
            offset = offset + dir * drawPx;
            cap = 1;
        }
        const ndcOffset = (offset / (exposure.$.resolution * 0.5)) * clip.w;

        const gain =
            power * coverage * spread * nearFade * haze * exposure.$.gain;
        return {
            position: d.vec4f(clip.xy + ndcOffset, clip.z, clip.w),
            across: side,
            along: f,
            cap,
            arc: here.w,
            color: color * gain,
            pulse,
            seed,
            lengthPx,
            bead: beadGain,
        };
    });

    const fragment = tgpu.fragmentFn({
        in: {
            across: d.f32,
            along: d.f32,
            cap: d.f32,
            arc: d.f32,
            color: d.vec3f,
            pulse: d.f32,
            seed: d.f32,
            lengthPx: d.f32,
            bead: d.f32,
        },
        out: d.vec4f,
    })((input) => {
        'use gpu';
        const r2 = input.across * input.across + input.cap * input.cap;
        // A hot core with a soft photographic halo around it.
        const core = std.exp(-r2 * 9);
        const halo = std.exp(-r2 * 2.6) * 0.22;
        const profile = core + halo;

        // Irregular brightness along the ground the light covered.
        const flicker =
            0.72 +
            0.28 *
                std.sin(input.arc * 0.37 + input.seed * 30) *
                std.sin(input.arc * 1.31 + input.seed * 7);
        // PWM-driven LEDs leave dashes fixed in the world.
        const dash = std.smoothstep(
            0.25,
            0.45,
            std.abs(std.fract(input.arc * 0.85 + input.seed) - 0.5) * 2
        );
        const pulse = std.mix(1, dash * 1.6, input.pulse);

        // The light where the shutter closed reads as a sharper bead.
        const bead =
            std.exp(-input.along * std.max(input.lengthPx, 1) * 0.35) *
            input.bead;
        // Runners' trails fade like an afterglow; lamps keep an even streak with soft ends.
        const runner = std.step(0.001, input.bead);
        const afterglow = std.mix(1, 0.08, std.pow(input.along, 0.7));
        const tail = std.mix(
            std.mix(1, 0.55, std.smoothstep(0.35, 1, input.along)),
            afterglow,
            runner
        );

        const energy = profile * flicker * pulse * (tail + bead);
        // Overexposed cores burn towards white.
        const lum = std.max(
            input.color.x,
            std.max(input.color.y, input.color.z)
        );
        const white = d.vec3f(lum * 0.85);
        const tint = std.mix(input.color, white, core * 0.35);
        return d.vec4f(tint * energy, 0);
    });

    const additive = {
        color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
        alpha: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
    } as const;

    const pipeline = root.createRenderPipeline({
        vertex,
        fragment,
        targets: { format: 'rgba16float', blend: additive },
        primitive: { topology: 'triangle-strip' },
        depthStencil: {
            format: 'depth32float',
            depthWriteEnabled: false,
            depthCompare: 'less',
        },
    });

    const state = {
        particleCount: 0,
        bead: 1.4,
        spread: 0.4,
        lampGain: 1,
        trail: 1,
    };

    return {
        lampCount: LAMPS,
        settings,
        initAsync: () => pipeline.initAsync(),
        update(active: number, lampGain: number, trail: number) {
            state.particleCount = active;
            state.lampGain = lampGain;
            state.trail = trail;
            settings.write(state);
        },
        draw(pass: TgpuRenderPass) {
            pipeline.with(pass).draw(VERTICES, state.particleCount + LAMPS);
        },
        destroy() {
            lamps.buffer.destroy();
            settings.buffer.destroy();
        },
    };
}

export type Streaks = ReturnType<typeof createStreaks>;

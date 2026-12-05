/**
 * Runners as luminous particles, simulated on the GPU.
 *
 * Each particle lives on its own lane outline and is stored as a lap fraction (`phase`), so its
 * world position is a pure function of the track. Pack members chase a preferred gap to the pack
 * with a soft spring and some breathing in their pace; stragglers run their own pace around the
 * whole oval. The CPU writes the particles once and never reads them back.
 */
import { d, std, tgpu, type TgpuComputePass, type TgpuRoot } from 'typegpu';
import { LANE, laneCenter, perimeterGpu } from './track.ts';
import type { Uniforms } from './uniforms.ts';

export const MAX_PARTICLES = 8_000;

export const Particle = d.struct({
    /** Lap fraction on this particle's own lane outline. */
    phase: d.f32,
    /** Radius of the lane line it follows, metres. */
    lane: d.f32,
    /** Height of the light above the track, metres. */
    height: d.f32,
    /** Current speed, m/s, written by the simulation and read for the exposure. */
    speed: d.f32,
    /** Pack members: preferred gap to the pack in laps. Stragglers: pace relative to the pack. */
    offset: d.f32,
    seed: d.f32,
    /** 0 pack member, 1 straggler. */
    kind: d.f32,
    /** Palette index in the integer part, colour drift in the fraction. */
    hue: d.f32,
    /** Width of the light, metres. */
    width: d.f32,
    /** Radiant power, unitless. */
    power: d.f32,
    /** 0 steady light, 1 a pulsing LED that leaves dashes. */
    pulse: d.f32,
    pad: d.f32,
});

export const ParticleArray = d.arrayOf(Particle, MAX_PARTICLES);

/** A seeded generator so the field looks the same on every load. */
function mulberry32(seed: number) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function initialParticles() {
    const rand = mulberry32(1896);
    const gauss = () => {
        const u = Math.max(rand(), 1e-6);
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
    };
    // Distance races bunch on the inside lanes; a few runners swing wide.
    const laneWeights = [0.3, 0.24, 0.17, 0.11, 0.07, 0.05, 0.035, 0.025];
    const pickLane = () => {
        let x = rand();
        for (let i = 0; i < laneWeights.length; i++) {
            x -= laneWeights[i]!;
            if (x <= 0) return i;
        }
        return 0;
    };

    return Array.from({ length: MAX_PARTICLES }, () => {
        const straggler = rand() < 0.16;
        const lane = laneCenter(pickLane()) + gauss() * 0.22 * LANE;
        // Pack depth: a bunch some 25 m long around the pack's centre, with a thin tail behind.
        const gap = gauss() * 0.028 - (rand() < 0.15 ? rand() * 0.07 : 0);
        const bright = rand();
        return {
            phase: straggler ? rand() : 0.25 + gap,
            lane,
            // Most lights sit at hip and chest height; some low shoe lights, some high head lights.
            height:
                rand() < 0.12
                    ? 0.08 + rand() * 0.15
                    : rand() < 0.15
                      ? 1.6 + rand() * 0.25
                      : 0.7 + rand() * 0.8,
            speed: 0,
            offset: straggler ? 0.72 + rand() * 0.45 : gap,
            seed: rand(),
            kind: straggler ? 1 : 0,
            hue: Math.floor(rand() * 5) + rand(),
            width: 0.012 * Math.exp(rand() * rand() * 2.4),
            // Log-normal power: most lights are modest, a few burn hot.
            power: 0.5 * Math.exp(gauss() * 0.7) * (bright > 0.985 ? 5 : 1),
            pulse: rand() < 0.14 ? 1 : 0,
            pad: 0,
        };
    });
}

export function createParticles(root: TgpuRoot, uniforms: Uniforms) {
    const particles = root.createMutable(ParticleArray, initialParticles());
    const world = uniforms.world;

    const simulate = tgpu.computeFn({
        workgroupSize: [64],
        in: { gid: d.builtin.globalInvocationId },
    })(({ gid }) => {
        'use gpu';
        if (gid.x >= MAX_PARTICLES) {
            return;
        }
        const p = particles.$[gid.x];
        const len = perimeterGpu(p.lane);
        const t = world.$.time;
        // Breathing pace: two slow incommensurate waves per runner.
        const breath =
            std.sin(t * (0.21 + p.seed * 0.37) + p.seed * 61.7) * 0.6 +
            std.sin(t * (0.83 + p.seed * 0.5) + p.seed * 13.1) * 0.4;

        let speed = d.f32(0);
        if (p.kind < 0.5) {
            // Signed gap to the pack, in laps, wrapped to [-0.5, 0.5).
            const rel = std.fract(p.phase - world.$.packPhase + 0.5) - 0.5;
            const drift = std.sin(t * 0.05 + p.seed * 40) * 0.006;
            const error = (p.offset + drift - rel) * len;
            speed =
                world.$.packSpeed *
                (1 + 0.05 * breath + std.clamp(error * 0.03, -0.35, 0.35));
        } else {
            speed = world.$.packSpeed * p.offset * (1 + 0.08 * breath);
        }

        particles.$[gid.x].speed = speed;
        particles.$[gid.x].phase = std.fract(
            p.phase + (speed * world.$.dt) / len
        );
    });

    const pipeline = root.createComputePipeline({ compute: simulate });

    return {
        particles,
        initAsync: () => pipeline.initAsync(),
        record(pass: TgpuComputePass) {
            pipeline
                .with(pass)
                .dispatchWorkgroups(Math.ceil(MAX_PARTICLES / 64));
        },
        destroy() {
            particles.buffer.destroy();
        },
    };
}

export type Particles = ReturnType<typeof createParticles>;

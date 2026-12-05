/**
 * The scene, independent of the page: give it a root, a surface to draw into, the live settings
 * and the viewer's input, and call `frame` once per frame. The web host (engine.ts) and the
 * headless GPU test both run it this way.
 *
 * Each frame records:
 *
 *   simulate runners (compute)
 *   → surfaces + depth (stadium, sky)
 *   → streaks (runner lights and lamps through the shutter keys, additive, depth-tested)
 *   → shutter (camera-path gather of surfaces + streaks, onto ping-pong film)
 *   → depth of field → bloom → final pass (tone, fringing, grain) → surface
 */
import {
    cameras,
    dynamicResolution,
    profiler,
    targets,
    type Frame,
    type Surface,
} from '@typegpu/kit';
import type { TgpuRoot } from 'typegpu';
import { createRig } from './camera.ts';
import type { Input } from './input.ts';
import { createLook } from './look.ts';
import { palettes, type Params } from './params.ts';
import { createParticles, MAX_PARTICLES } from './particles.ts';
import { createShutter } from './shutter.ts';
import { createStadium } from './stadium.ts';
import { createStreaks } from './streaks.ts';
import { laneCenter, perimeter, trackPoint } from './track.ts';
import { createUniforms, PACK_LIGHTS } from './uniforms.ts';

/** Race pace of the pack at speed 1, m/s. */
const PACE = 7.2;
const PACK_LANE = laneCenter(1.5);
const SCALES = [0.4, 0.5, 0.625, 0.75, 0.875, 1];

export interface Stats {
    fps: number;
    scale: number;
    width: number;
    height: number;
    intensity: number;
    gpuMs: number | undefined;
}

export interface SceneOptions {
    readonly params: Params;
    readonly input: Input;
    readonly reducedMotion: () => boolean;
    /** Starting resolution scale; adaptive resolution moves it from there. */
    readonly scale?: number;
    /** Holds the resolution scale instead of adapting it, for tests and captures. */
    readonly fixedScale?: boolean;
    readonly onStats?: (stats: Stats) => void;
}

const smoothstep = (a: number, b: number, x: number) => {
    const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
    return t * t * (3 - 2 * t);
};

export async function createScene(
    root: TgpuRoot,
    surface: Surface,
    options: SceneOptions
) {
    const { params, input } = options;
    const made: { destroy(): void }[] = [];
    try {
        return await build();
    } catch (error) {
        for (const m of made.reverse()) m.destroy();
        throw error;
    }

    async function build() {
        // Adaptive resolution: GPU timestamps when the device has them, frame times otherwise.
        const gpu = profiler.create(root);
        made.push(gpu);
        const simulateTimer = gpu.timer('simulate');
        const outputTimer = gpu.timer('output');
        const detail = dynamicResolution.create(gpu.frame, {
            budget: (interval) => 0.8 * interval,
            range: [SCALES[0]!, 1],
        });
        let scale = options.scale ?? 0.875;
        detail.scale = scale;
        const size = targets.scaled(surface, () => scale);

        const screen = targets.create(root, size, {
            surfaces: { format: 'rgba16float', sampled: true },
            streaks: { format: 'rgba16float', sampled: true },
            depth: { format: 'depth32float', sampled: true },
        });
        made.push(screen);

        const uniforms = createUniforms(root);
        made.push(uniforms);
        const particles = createParticles(root, uniforms);
        made.push(particles);
        const stadium = createStadium(root, uniforms);
        const streaks = createStreaks(root, uniforms, particles);
        made.push(streaks);
        const shutter = createShutter(root, size, uniforms, {
            surfaces: () => screen.textures.surfaces,
            depth: () => screen.textures.depth,
            streaks: () => screen.textures.streaks,
        });
        made.push(shutter);
        const lens = cameras.custom(root);
        const look = createLook(root, lens, {
            format: surface.format,
            source: shutter,
            depth: () => screen.textures.depth,
        });
        made.push(look);

        await Promise.all([
            particles.initAsync(),
            stadium.initAsync(),
            streaks.initAsync(),
            shutter.initAsync(),
            look.initAsync(),
        ]);

        const rig = createRig();

        const sim = { time: 0, packPhase: 0.25, packSpeed: PACE };
        const packPoint = [0, 0, 0];
        const packOffsets = [10, 3, -4, -11, -21];
        const packLanes = [0.7, 1.7, 0.4, 2.6, 1.3];

        // CPU fallback for adaptive resolution when timestamps are unavailable.
        let averageDt = 1 / 60;
        let cooldown = 2;
        let statsTimer = 0;
        let frameCount = 0;
        let statsElapsed = 0;

        function frame(frame: Frame) {
            const realDt = frame.dt;
            input.update(realDt);
            const reduced = options.reducedMotion();
            const motion = reduced ? 0.12 : 1;
            const intensity = input.intensity;
            const dt = params.paused ? 0 : realDt * motion;
            sim.time += dt;

            // The pack and its pace.
            sim.packSpeed = PACE * params.speed * (1 + 1.7 * intensity);
            sim.packPhase =
                (sim.packPhase + (sim.packSpeed * dt) / perimeter(PACK_LANE)) %
                1;

            // World uniform: palette, pack lights, clock.
            const w = uniforms.worldHost;
            const wo = uniforms.worldOffsets;
            const palette = palettes[params.palette];
            for (let i = 0; i < 5; i++) {
                const c = palette[i]!;
                w[wo.palette + i * 4] = c[0];
                w[wo.palette + i * 4 + 1] = c[1];
                w[wo.palette + i * 4 + 2] = c[2];
                w[wo.palette + i * 4 + 3] = 1;
            }
            for (let i = 0; i < PACK_LIGHTS; i++) {
                const lane = laneCenter(packLanes[i]!);
                trackPoint(
                    lane,
                    sim.packPhase * perimeter(lane) + packOffsets[i]!,
                    1.0,
                    packPoint
                );
                w[wo.packLights + i * 4] = packPoint[0]!;
                w[wo.packLights + i * 4 + 1] = packPoint[1]!;
                w[wo.packLights + i * 4 + 2] = packPoint[2]!;
                w[wo.packLights + i * 4 + 3] = 1.4;
            }
            w[wo.packPhase] = sim.packPhase;
            w[wo.packSpeed] = sim.packSpeed;
            w[wo.dt] = dt;
            w[wo.time] = sim.time;
            uniforms.flushWorld();

            // Resolution: follow GPU time, or frame time without timestamps.
            if (options.fixedScale) {
                // Hold the scale.
            } else if (gpu.available) {
                detail.update(frame);
                scale = SCALES.reduce((best, s) =>
                    Math.abs(s - detail.scale) < Math.abs(best - detail.scale)
                        ? s
                        : best
                );
            } else if (realDt > 0) {
                averageDt += (realDt - averageDt) * 0.05;
                cooldown -= realDt;
                if (cooldown <= 0) {
                    const at = SCALES.indexOf(scale);
                    if (averageDt > 1 / 50 && at > 0) {
                        scale = SCALES[at - 1]!;
                        cooldown = 1.5;
                    } else if (averageDt < 1 / 57 && at < SCALES.length - 1) {
                        scale = SCALES[at + 1]!;
                        cooldown = 4;
                    }
                }
            }
            if (screen.fit()) shutter.reset();

            // Camera over the open shutter.
            const { packCenter } = rig.update(
                {
                    dt,
                    time: sim.time,
                    packPhase: sim.packPhase,
                    speed: sim.packSpeed,
                    intensity,
                    pointer: input.pointer,
                    motion,
                },
                params
            );
            const shutterTime =
                (params.shutter + Math.pow(intensity, 1.2) * 0.5) *
                (reduced ? 1.6 : 1);
            const keys = rig.writeKeys(uniforms, {
                time: sim.time,
                shutter: shutterTime,
                aspect: screen.width / screen.height,
                height: screen.height,
                zoomBurst: params.zoomBurst * (0.12 + 0.88 * intensity) * 0.3,
                shakeAmount:
                    params.shake *
                    (0.0012 + 0.006 * intensity * intensity) *
                    motion,
            });
            lens.write(keys.view, keys.projection);

            const e = uniforms.exposureHost;
            const eo = uniforms.offsets;
            e[eo.shutter] = shutterTime;
            e[eo.resolution] = screen.width;
            e[eo.resolution + 1] = screen.height;
            e[eo.time] = sim.time;
            e[eo.haze] = params.haze;
            e[eo.intensity] = intensity;
            e[eo.dissolve] = smoothstep(0.2, 0.9, intensity);
            e[eo.gain] = 0.9;
            uniforms.flushExposure();

            const active = Math.round(
                MAX_PARTICLES * Math.min(Math.max(params.density, 0), 1)
            );
            streaks.update(
                active,
                1,
                params.trail *
                    (1 + 2.2 * Math.pow(intensity, 1.2)) *
                    (reduced ? 2 : 1)
            );

            const dx = packCenter[0]! - keys.eye[0]!;
            const dy = packCenter[1]! - keys.eye[1]!;
            const dz = packCenter[2]! - keys.eye[2]!;
            look.update({
                time: sim.time + frame.time,
                grain: params.grain,
                aberration: params.aberration,
                exposure: params.exposure,
                bloom: params.bloom,
                focus: Math.min(Math.max(Math.hypot(dx, dy, dz), 3), 80),
                aperture: params.aperture * 0.08,
            });

            // ─── Record ──────────────────────────────────────────────────────────────
            const encoder = frame.encoder;
            const compute = encoder.beginComputePass({
                timestampWrites: simulateTimer.writes(),
            });
            if (dt > 0) particles.record(compute);
            compute.end();

            const surfacesPass = encoder.beginRenderPass({
                colorAttachments: { view: screen.views.surfaces },
                depthStencilAttachment: { view: screen.views.depth },
            });
            stadium.draw(surfacesPass);
            surfacesPass.end();

            const streaksPass = encoder.beginRenderPass({
                colorAttachments: {
                    view: screen.views.streaks,
                    clearValue: [0, 0, 0, 0],
                },
                depthStencilAttachment: {
                    view: screen.views.depth,
                    depthLoadOp: 'load',
                    depthStoreOp: 'store',
                },
            });
            streaks.draw(streaksPass);
            streaksPass.end();

            const taps = Math.round(6 + 22 * Math.min(shutterTime / 0.6, 1));
            shutter.record(frame, {
                persistence: Math.min(
                    params.persistence + 0.3 * intensity,
                    0.985
                ),
                taps,
                dt: realDt,
            });
            look.blur.record(frame);
            look.glow.record(frame);
            look.final.record(frame, surface.view(frame), {
                timestampWrites: outputTimer.writes(),
            });
            gpu.capture(frame);

            // Stats for the panel, twice a second.
            frameCount++;
            statsElapsed += realDt;
            statsTimer += realDt;
            if (statsTimer > 0.5 && options.onStats) {
                options.onStats({
                    fps: frameCount / Math.max(statsElapsed, 1e-3),
                    scale,
                    width: screen.width,
                    height: screen.height,
                    intensity,
                    gpuMs: gpu.frame.ms,
                });
                statsTimer = 0;
                frameCount = 0;
                statsElapsed = 0;
            }
        }

        return {
            frame,
            destroy() {
                for (const m of made.reverse()) m.destroy();
            },
        };
    }
}

export type Scene = Awaited<ReturnType<typeof createScene>>;

/**
 * Uniforms every pass reads, split by what they describe: the exposure (camera over the shutter
 * interval) and the world (palette, pack lights, simulation clock).
 */
import { d, type TgpuRoot } from 'typegpu';

/** Camera matrices sampled across the open shutter: key 0 is now, the last key is the shutter opening. */
export const KEYS = 16;
export const PACK_LIGHTS = 5;

export const Exposure = d.struct({
    keys: d.arrayOf(d.mat4x4f, KEYS),
    invViewProj: d.mat4x4f,
    eye: d.vec3f,
    /** Seconds the shutter stays open. */
    shutter: d.f32,
    resolution: d.vec2f,
    /** Pixels per world unit at unit view depth. */
    focal: d.f32,
    time: d.f32,
    haze: d.f32,
    /** 0 calm … 1 full acceleration. */
    intensity: d.f32,
    /** 0 the track reads as a track … 1 it dissolves into streaks. */
    dissolve: d.f32,
    /** Global gain for light sources. */
    gain: d.f32,
});

export const World = d.struct({
    palette: d.arrayOf(d.vec4f, 5),
    /** xyz position, w power, for the lights that wash over the track around the pack. */
    packLights: d.arrayOf(d.vec4f, PACK_LIGHTS),
    packPhase: d.f32,
    packSpeed: d.f32,
    dt: d.f32,
    time: d.f32,
});

export function createUniforms(root: TgpuRoot) {
    const exposure = root.createUniform(Exposure);
    const world = root.createUniform(World);

    // One host copy per uniform, laid out as WGSL expects, written in place each frame.
    const exposureHost = new Float32Array(d.sizeOf(Exposure) / 4);
    const at = (pick: (s: d.Infer<typeof Exposure>) => unknown) =>
        // biome-ignore lint: the accessor only reads the path
        d.memoryLayoutOf(Exposure, pick as never).offset / 4;
    const offsets = {
        keys: 0,
        invViewProj: at((s) => s.invViewProj),
        eye: at((s) => s.eye),
        shutter: at((s) => s.shutter),
        resolution: at((s) => s.resolution),
        focal: at((s) => s.focal),
        time: at((s) => s.time),
        haze: at((s) => s.haze),
        intensity: at((s) => s.intensity),
        dissolve: at((s) => s.dissolve),
        gain: at((s) => s.gain),
    };

    const worldHost = new Float32Array(d.sizeOf(World) / 4);
    const atWorld = (pick: (s: d.Infer<typeof World>) => unknown) =>
        d.memoryLayoutOf(World, pick as never).offset / 4;
    const worldOffsets = {
        palette: 0,
        packLights: atWorld((s) => s.packLights),
        packPhase: atWorld((s) => s.packPhase),
        packSpeed: atWorld((s) => s.packSpeed),
        dt: atWorld((s) => s.dt),
        time: atWorld((s) => s.time),
    };

    return {
        exposure,
        world,
        exposureHost,
        offsets,
        /** A view of the key matrix `j` inside the host copy, for wgpu-matrix to write into. */
        key: (j: number) => exposureHost.subarray(j * 16, j * 16 + 16),
        invViewProj: () =>
            exposureHost.subarray(
                offsets.invViewProj,
                offsets.invViewProj + 16
            ),
        flushExposure: () => exposure.buffer.write(exposureHost.buffer),
        worldHost,
        worldOffsets,
        flushWorld: () => world.buffer.write(worldHost.buffer),
        destroy() {
            exposure.buffer.destroy();
            world.buffer.destroy();
        },
    };
}

export type Uniforms = ReturnType<typeof createUniforms>;

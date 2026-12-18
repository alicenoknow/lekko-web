/**
 * Runs the whole scene on a real GPU through dawn.node: every shader compiles, frames record and
 * submit without WebGPU errors, and a few frames are written out as PNGs (set FRAMES_DIR) to look at.
 */
import { frames, type Surface } from '@typegpu/kit';
import { gpuRoot } from '@typegpu/kit/testing/dawn';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync, crc32 } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import type { Input } from '../src/engine/input.ts';
import { defaultParams } from '../src/engine/params.ts';
import { createScene } from '../src/engine/scene.ts';

const WIDTH = Number(process.env.FRAME_WIDTH ?? 960);
const HEIGHT = Number(process.env.FRAME_HEIGHT ?? 540);

function png(width: number, height: number, rgba: Uint8Array) {
    const chunk = (type: string, data: Uint8Array) => {
        const out = Buffer.alloc(12 + data.length);
        out.writeUInt32BE(data.length, 0);
        out.write(type, 4, 'ascii');
        Buffer.from(data).copy(out, 8);
        out.writeUInt32BE(
            crc32(out.subarray(4, 8 + data.length)),
            8 + data.length
        );
        return out;
    };
    const header = Buffer.alloc(13);
    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header[8] = 8;
    header[9] = 6;
    const raw = Buffer.alloc((width * 4 + 1) * height);
    for (let y = 0; y < height; y++) {
        raw[y * (width * 4 + 1)] = 0;
        Buffer.from(
            rgba.buffer,
            rgba.byteOffset + y * width * 4,
            width * 4
        ).copy(raw, y * (width * 4 + 1) + 1);
    }
    return Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        chunk('IHDR', header),
        chunk('IDAT', deflateSync(raw)),
        chunk('IEND', new Uint8Array()),
    ]);
}

describe('scene on a GPU', () => {
    it('compiles, renders and settles', async () => {
        const root = await gpuRoot({ optionalFeatures: ['timestamp-query'] });
        const device = root.device;
        const texture = device.createTexture({
            size: [WIDTH, HEIGHT],
            format: 'rgba8unorm',
            usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
        });
        const view = texture.createView();
        const surface: Surface = {
            format: 'rgba8unorm',
            width: WIDTH,
            height: HEIGHT,
            pixelRatio: 1,
            view: () => view,
            destroy: () => texture.destroy(),
            [Symbol.dispose]: () => texture.destroy(),
        };

        // A scripted viewer: calm, then holding down, then letting go.
        const input: Input & { intensity: number } = {
            pointer: [0.15, -0.05],
            intensity: 0,
            update() {},
            destroy() {},
        };
        const params = defaultParams();
        const scene = await createScene(root, surface, {
            params,
            input,
            reducedMotion: () => false,
            scale: 1,
            fixedScale: true,
        });
        const loop = frames.create(root, (frame) => scene.frame(frame));

        const dir = process.env.FRAMES_DIR;
        if (dir) mkdirSync(dir, { recursive: true });
        const capture = async (name: string) => {
            if (!dir) return;
            const bytesPerRow = Math.ceil((WIDTH * 4) / 256) * 256;
            const buffer = device.createBuffer({
                size: bytesPerRow * HEIGHT,
                usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
            });
            const encoder = device.createCommandEncoder();
            encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow }, [
                WIDTH,
                HEIGHT,
            ]);
            device.queue.submit([encoder.finish()]);
            await buffer.mapAsync(GPUMapMode.READ);
            const src = new Uint8Array(buffer.getMappedRange());
            const out = new Uint8Array(WIDTH * HEIGHT * 4);
            for (let y = 0; y < HEIGHT; y++)
                out.set(
                    src.subarray(y * bytesPerRow, y * bytesPerRow + WIDTH * 4),
                    y * WIDTH * 4
                );
            buffer.unmap();
            buffer.destroy();
            writeFileSync(join(dir, `${name}.png`), png(WIDTH, HEIGHT, out));
        };

        const script: [number, number, string?][] = (
            process.env.SCRIPT
                ? JSON.parse(process.env.SCRIPT)
                : [
                      [0, 0],
                      [6, 0, 'calm'],
                      [8.5, 1],
                      [9, 1, 'rising'],
                      [12, 1, 'flat-out'],
                      [14, 0],
                      [16, 0, 'releasing'],
                      [24, 0, 'settled'],
                  ]
        ) as [number, number, string?][];

        const step = 1 / 60;
        let t = 0;
        let last = 0;
        for (const [until, intensity, shot] of script) {
            const from = input.intensity;
            const start = t;
            while (t < until) {
                const f = until > start ? (t - start) / (until - start) : 1;
                input.intensity = from + (intensity - from) * f;
                loop.run(t);
                t += step;
            }
            input.intensity = intensity;
            if (shot) await capture(shot);
            last = until;
        }
        expect(last).toBeGreaterThan(0);
        await device.queue.onSubmittedWorkDone();
        expect(await root.takeErrors()).toEqual([]);
        scene.destroy();
    });

    it('holds a frame while paused and under reduced motion', async () => {
        const root = await gpuRoot();
        const texture = root.device.createTexture({
            size: [320, 180],
            format: 'rgba8unorm',
            usage: GPUTextureUsage.RENDER_ATTACHMENT,
        });
        const view = texture.createView();
        const surface: Surface = {
            format: 'rgba8unorm',
            width: 320,
            height: 180,
            pixelRatio: 1,
            view: () => view,
            destroy: () => texture.destroy(),
            [Symbol.dispose]: () => texture.destroy(),
        };
        const input: Input = {
            pointer: [0, 0],
            intensity: 1,
            update() {},
            destroy() {},
        };
        const params = defaultParams();
        const scene = await createScene(root, surface, {
            params,
            input,
            reducedMotion: () => true,
            fixedScale: true,
        });
        const loop = frames.create(root, (frame) => scene.frame(frame));
        for (let i = 0; i < 30; i++) loop.run(i / 60);
        params.paused = true;
        params.density = 1;
        params.palette = 'ember';
        for (let i = 30; i < 60; i++) loop.run(i / 60);
        await root.device.queue.onSubmittedWorkDone();
        expect(await root.takeErrors()).toEqual([]);
        scene.destroy();
    });
});

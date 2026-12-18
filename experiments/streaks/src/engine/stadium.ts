/**
 * The stadium as procedural bands around the oval, generated in the vertex shader from the
 * vertex index: infield, track, apron, advertising boards, stands and the roof. Nothing is loaded.
 *
 * Surfaces are mostly dark: the picture is made of light, and the track is there to be recognised
 * at rest and to dissolve once the camera accelerates.
 */
import { randf } from '@typegpu/noise';
import {
    common,
    d,
    std,
    tgpu,
    type TgpuRenderPass,
    type TgpuRoot,
} from 'typegpu';
import { INNER, LANE, LANES, OUTER, pointAtGpu } from './track.ts';
import { PACK_LIGHTS, type Uniforms } from './uniforms.ts';

const SEGMENTS = 960;
const VERTICES = SEGMENTS * 6;

const Band = d.struct({
    r0: d.f32,
    h0: d.f32,
    r1: d.f32,
    h1: d.f32,
    kind: d.f32,
});

const KIND = {
    infield: 0,
    track: 1,
    apron: 2,
    boards: 3,
    stands: 4,
    roof: 5,
} as const;

const bandList = [
    { r0: 0, h0: 0, r1: INNER - 0.25, h1: 0, kind: KIND.infield },
    { r0: INNER - 0.25, h0: 0, r1: OUTER + 2.2, h1: 0, kind: KIND.track },
    { r0: OUTER + 2.2, h0: 0, r1: OUTER + 5, h1: 0, kind: KIND.apron },
    { r0: OUTER + 5, h0: 0, r1: OUTER + 5, h1: 0.95, kind: KIND.boards },
    { r0: OUTER + 5, h0: 0.95, r1: OUTER + 66, h1: 36, kind: KIND.stands },
    { r0: OUTER + 66, h0: 36, r1: OUTER + 23.5, h1: 40.5, kind: KIND.roof },
];
const BANDS = tgpu.const(d.arrayOf(Band, bandList.length), bandList);
const CORNERS = tgpu.const(d.arrayOf(d.vec2f, 6), [
    d.vec2f(0, 0),
    d.vec2f(1, 0),
    d.vec2f(0, 1),
    d.vec2f(0, 1),
    d.vec2f(1, 0),
    d.vec2f(1, 1),
]);

export function createStadium(root: TgpuRoot, uniforms: Uniforms) {
    const exposure = uniforms.exposure;
    const world = uniforms.world;

    /** Dim, slightly blue night air with a glow where the floodlights scatter. */
    const hazeColor = (dir: d.v3f) => {
        'use gpu';
        const rim = std.exp(-std.pow((dir.y - 0.35) / 0.4, 2));
        const low = std.exp(-std.max(dir.y, 0) * 6);
        return (
            d.vec3f(0.003, 0.005, 0.012) +
            d.vec3f(0.012, 0.0115, 0.012) * rim * exposure.$.haze +
            d.vec3f(0.012, 0.008, 0.008) * low * exposure.$.haze
        );
    };

    // ─── Sky ───────────────────────────────────────────────────────────────────
    const sky = tgpu.fragmentFn({ in: { uv: d.vec2f }, out: d.vec4f })(({
        uv,
    }) => {
        'use gpu';
        const ndc = d.vec2f(uv.x * 2 - 1, 1 - uv.y * 2);
        const far = exposure.$.invViewProj * d.vec4f(ndc, 1, 1);
        const dir = std.normalize(far.xyz / far.w - exposure.$.eye);
        const up = std.saturate(dir.y);
        const zenith = std.mix(
            d.vec3f(0.004, 0.009, 0.034),
            d.vec3f(0.0015, 0.003, 0.016),
            up
        );
        return d.vec4f(zenith + hazeColor(dir) * 0.6, 1);
    });

    const skyPipeline = root.createRenderPipeline({
        vertex: common.fullScreenTriangle,
        fragment: sky,
        targets: { format: 'rgba16float' },
        depthStencil: {
            format: 'depth32float',
            depthWriteEnabled: false,
            depthCompare: 'always',
        },
    });

    // ─── Bands ─────────────────────────────────────────────────────────────────
    const vertex = tgpu.vertexFn({
        in: { vid: d.builtin.vertexIndex, iid: d.builtin.instanceIndex },
        out: {
            position: d.builtin.position,
            world: d.vec3f,
            radius: d.f32,
            param: d.f32,
            across: d.f32,
            kind: d.f32,
        },
    })(({ vid, iid }) => {
        'use gpu';
        const band = BANDS.$[iid];
        const segment = std.floor(d.f32(vid) / 6);
        const corner = CORNERS.$[vid % d.u32(6)];
        const t = ((segment + corner.x) * 4) / SEGMENTS;
        const r = std.mix(band.r0, band.r1, corner.y);
        const h = std.mix(band.h0, band.h1, corner.y);
        const xz = pointAtGpu(r, t);
        const p = d.vec3f(xz.x, h, xz.y);
        return {
            position: exposure.$.keys[0] * d.vec4f(p, 1),
            world: p,
            radius: r,
            param: t,
            across: corner.y,
            kind: band.kind,
        };
    });

    /** Light the pack throws onto a horizontal surface, with a little sheen towards the eye. */
    const packLight = (p: d.v3f, view: d.v3f, gloss: number) => {
        'use gpu';
        let sum = d.vec3f();
        for (const i of tgpu.unroll(std.range(PACK_LIGHTS))) {
            const light = world.$.packLights[i];
            const toLight = light.xyz - p;
            const dist2 = std.dot(toLight, toLight);
            const l = toLight / std.sqrt(dist2);
            const h = std.normalize(l + view);
            const diffuse = std.max(l.y, 0);
            const sheen = std.pow(std.max(h.y, 0), 28) * gloss;
            sum +=
                (world.$.palette[i].xyz * light.w * (diffuse + sheen)) /
                (1 + dist2 * 0.35);
        }
        return sum;
    };

    const fragment = tgpu.fragmentFn({
        in: {
            world: d.vec3f,
            radius: d.f32,
            param: d.f32,
            across: d.f32,
            kind: d.f32,
            pos: d.builtin.position,
        },
        out: d.vec4f,
    })((input) => {
        'use gpu';
        // Derivatives first, while every pixel still runs the same code.
        const fwR = std.fwidth(input.radius);
        const fwT = std.fwidth(input.param);

        const toEye = exposure.$.eye - input.world;
        const dist = std.length(toEye);
        const view = toEye / dist;
        const kind = d.u32(input.kind + 0.5);
        const dissolve = exposure.$.dissolve;
        let color = d.vec3f();

        if (kind === KIND.infield) {
            randf.seed2(std.floor(input.world.xz * 3));
            const tuft = 0.7 + randf.sample() * 0.6;
            color =
                d.vec3f(0.009, 0.016, 0.01) * tuft +
                packLight(input.world, view, 0.1) * 0.02;
        } else if (kind === KIND.track) {
            // Lane lines: white paint 5 cm wide on every lane boundary.
            const lanePos = (input.radius - INNER) / LANE;
            const nearest = std.clamp(std.round(lanePos), 0, LANES);
            const fromLine = std.abs(input.radius - (INNER + nearest * LANE));
            const aa = fwR + 0.004;
            const line = 1 - std.smoothstep(0.025 - aa, 0.025 + aa, fromLine);
            // A kerb along the inside edge.
            const kerb =
                1 -
                std.smoothstep(
                    -0.02 - fwR,
                    0.02 + fwR,
                    input.radius - (INNER - 0.06)
                );
            // Relay and start marks across the lanes on the straights.
            const markAt = std.abs(std.fract(input.param * 2 + 0.25) - 0.5);
            const onStraight = d.f32(std.fract(input.param * 0.5) < 0.5);
            const mark =
                (1 - std.smoothstep(0.004, 0.004 + fwT * 2, markAt)) *
                onStraight *
                0.6;

            randf.seed2(std.floor(input.world.xz * 22));
            const grain = 0.78 + randf.sample() * 0.44;
            const rubber = d.vec3f(0.33, 0.075, 0.042) * grain;
            const paint = std.max(std.max(line, kerb), mark);
            // Paint loses its contrast as the frame turns abstract.
            const albedo = std.mix(
                rubber,
                d.vec3f(0.75, 0.74, 0.72),
                paint * (1 - 0.75 * dissolve)
            );
            const flood = 0.13 * (1 - 0.35 * dissolve);
            color =
                albedo *
                (flood +
                    packLight(input.world, view, 0.55 + paint * 0.6) * 0.35);
        } else if (kind === KIND.apron) {
            color =
                d.vec3f(0.028, 0.028, 0.03) +
                packLight(input.world, view, 0.2) * 0.01;
        } else if (kind === KIND.boards) {
            // LED advertising: panels of saturated colour with a crawling dot pattern.
            const along = input.param * 160;
            const panel = std.floor(along / 9);
            randf.seed2(d.vec2f(panel, 17.3));
            const pick = randf.sample();
            let tint = d.vec3f(1, 0.04, 0.42);
            if (pick < 0.3) {
                tint = d.vec3f(0.15, 0.22, 1);
            } else if (pick < 0.45) {
                tint = d.vec3f(1, 0.55, 0.06);
            } else if (pick < 0.55) {
                tint = d.vec3f(0.9, 0.9, 1);
            }
            const crawl =
                0.55 +
                0.45 * std.sin(along * 1.7 - exposure.$.time * 5 + panel * 3);
            const frame =
                std.smoothstep(0.05, 0.12, input.across) *
                std.smoothstep(0.98, 0.9, input.across);
            const lit = std.step(0.38, randf.sample());
            color = tint * crawl * frame * lit * 0.9 + d.vec3f(0.004);
        } else if (kind === KIND.stands) {
            // Seat tiers and a scatter of phone screens and camera flashes.
            const tiers = std.smoothstep(
                0.85,
                1,
                std.abs(std.fract(input.across * 46) - 0.5) * 2
            );
            const grid = d.vec2f(input.param * 1400, input.across * 90);
            const cell = std.floor(grid);
            randf.seed2(cell);
            const lit = d.f32(randf.sample() < 0.012);
            const warm = randf.sample();
            const dot = std.smoothstep(
                0.32,
                0.1,
                std.length(std.fract(grid) - 0.5)
            );
            const spark =
                std.mix(d.vec3f(0.6, 0.75, 1), d.vec3f(1, 0.7, 0.4), warm) *
                lit *
                dot *
                1.4;
            color = d.vec3f(0.003, 0.003, 0.0045) * (1 + tiers * 2) + spark;
        } else {
            // Roof underside: black with faint ribs.
            const rib = std.smoothstep(
                0.9,
                1,
                std.abs(std.fract(input.param * 220) - 0.5) * 2
            );
            color =
                d.vec3f(0.002, 0.0025, 0.004) +
                d.vec3f(0.012, 0.013, 0.016) * rib;
        }

        // Atmospheric haze between the surface and the eye.
        const fog = 1 - std.exp(-dist * exposure.$.haze * 0.006);
        color = std.mix(color, hazeColor(view * -1), fog);
        return d.vec4f(color, 1);
    });

    const bandPipeline = root.createRenderPipeline({
        vertex,
        fragment,
        targets: { format: 'rgba16float' },
        depthStencil: {
            format: 'depth32float',
            depthWriteEnabled: true,
            depthCompare: 'less',
        },
    });

    return {
        initAsync: () =>
            Promise.all([skyPipeline.initAsync(), bandPipeline.initAsync()]),
        draw(pass: TgpuRenderPass) {
            skyPipeline.with(pass).draw(3);
            bandPipeline.with(pass).draw(VERTICES, bandList.length);
        },
    };
}

/**
 * Track geometry shared by the CPU (camera rig, pack lights) and the GPU (bands, streaks).
 *
 * The stadium follows IAAF dimensions: two 84.39 m straights joined by semicircles of 36.5 m,
 * eight 1.22 m lanes. Positions live in the xz plane, y is up, units are metres.
 *
 * A point on the stadium outline is addressed by a radius `r` and a structural parameter
 * `t ∈ [0, 4)`: 0–1 the near straight, 1–2 the far bend, 2–3 the far straight, 3–4 the near bend.
 * Every radius shares the same `t`, so bands built from it have radial edges. Runners use arc
 * length `s`, which `paramAt` converts to `t` for their own lane's perimeter.
 */
import { d, std } from 'typegpu';

export const STRAIGHT = 84.39;
export const HALF = STRAIGHT / 2;
export const INNER = 36.5;
export const LANE = 1.22;
export const LANES = 8;
export const OUTER = INNER + LANE * LANES;
/** Radius of the line through the middle of lane `i` (0-based). */
export const laneCenter = (i: number) => INNER + (i + 0.5) * LANE;

export const perimeter = (r: number) => 2 * STRAIGHT + 2 * Math.PI * r;

// ─── CPU ─────────────────────────────────────────────────────────────────────

/** Writes the outline point at radius `r` and parameter `t` into `out` as [x, z]. */
export function pointAt<T extends number[] | Float32Array>(
    r: number,
    t: number,
    out: T
): T {
    const tt = t - Math.floor(t / 4) * 4;
    if (tt < 1) {
        out[0] = -HALF + STRAIGHT * tt;
        out[1] = r;
    } else if (tt < 2) {
        const a = -Math.PI / 2 + Math.PI * (tt - 1);
        out[0] = HALF + r * Math.cos(a);
        out[1] = -r * Math.sin(a);
    } else if (tt < 3) {
        out[0] = HALF - STRAIGHT * (tt - 2);
        out[1] = -r;
    } else {
        const a = Math.PI / 2 + Math.PI * (tt - 3);
        out[0] = -HALF + r * Math.cos(a);
        out[1] = -r * Math.sin(a);
    }
    return out;
}

/** Converts arc length along the outline of radius `r` to the structural parameter. */
export function paramAt(r: number, s: number): number {
    const p = perimeter(r);
    const u = s - Math.floor(s / p) * p;
    const arc = Math.PI * r;
    if (u < STRAIGHT) return u / STRAIGHT;
    if (u < STRAIGHT + arc) return 1 + (u - STRAIGHT) / arc;
    if (u < 2 * STRAIGHT + arc) return 2 + (u - STRAIGHT - arc) / STRAIGHT;
    return 3 + (u - 2 * STRAIGHT - arc) / arc;
}

/** Curvature (1/m, positive when turning left) at arc length `s` on radius `r`. */
export function curvatureAt(r: number, s: number): number {
    const t = paramAt(r, s);
    return (t >= 1 && t < 2) || t >= 3 ? 1 / r : 0;
}

/** Writes the world position of arc length `s` on radius `r` at height `h` into `out`. */
export function trackPoint<T extends number[] | Float32Array>(
    r: number,
    s: number,
    h: number,
    out: T
): T {
    const xz = pointAt(r, paramAt(r, s), scratch);
    out[0] = xz[0]!;
    out[1] = h;
    out[2] = xz[1]!;
    return out;
}
const scratch = [0, 0];

// ─── GPU ─────────────────────────────────────────────────────────────────────

export const pointAtGpu = (r: number, t: number) => {
    'use gpu';
    const tt = t - std.floor(t / 4) * 4;
    let p = d.vec2f();
    if (tt < 1) {
        p = d.vec2f(-HALF + STRAIGHT * tt, r);
    } else if (tt < 2) {
        const a = -Math.PI / 2 + Math.PI * (tt - 1);
        p = d.vec2f(HALF + r * std.cos(a), -r * std.sin(a));
    } else if (tt < 3) {
        p = d.vec2f(HALF - STRAIGHT * (tt - 2), -r);
    } else {
        const a = Math.PI / 2 + Math.PI * (tt - 3);
        p = d.vec2f(-HALF + r * std.cos(a), -r * std.sin(a));
    }
    return p;
};

export const perimeterGpu = (r: number) => {
    'use gpu';
    return 2 * STRAIGHT + 2 * Math.PI * r;
};

export const paramAtGpu = (r: number, s: number) => {
    'use gpu';
    const p = perimeterGpu(r);
    const u = s - std.floor(s / p) * p;
    const arc = Math.PI * r;
    let t = d.f32(0);
    if (u < STRAIGHT) {
        t = u / STRAIGHT;
    } else if (u < STRAIGHT + arc) {
        t = 1 + (u - STRAIGHT) / arc;
    } else if (u < 2 * STRAIGHT + arc) {
        t = 2 + (u - STRAIGHT - arc) / STRAIGHT;
    } else {
        t = 3 + (u - 2 * STRAIGHT - arc) / arc;
    }
    return t;
};

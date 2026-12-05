/**
 * Live settings. The debug panel mutates this object; the engine reads it every frame, so
 * nothing here needs React state or a rebuild.
 */
export type PaletteName = 'olympic' | 'sodium' | 'nocturne' | 'ember';

export interface Params {
    /** Overall pace of runners and camera, 1 = race pace. */
    speed: number;
    /** Base shutter at rest, in seconds. Interaction lengthens it. */
    shutter: number;
    /** Seconds of path a runner's light trail covers at rest. Interaction lengthens it. */
    trail: number;
    /** How much of the previous exposure each frame keeps, 0–0.98. */
    persistence: number;
    /** Bloom added by the final pass. */
    bloom: number;
    /** Linear exposure trim. */
    exposure: number;
    /** Camera eye height above the track, metres. */
    cameraHeight: number;
    /** Camera position across the track: 0 inner kerb, 1 outer edge of lane 8. */
    cameraLane: number;
    /** Camera distance behind (negative) or ahead of the pack at rest, metres. */
    cameraLead: number;
    /** Fraction of the particle budget that is drawn and simulated. */
    density: number;
    palette: PaletteName;
    /** Radial zoom during the exposure, as a fraction of the field of view. */
    zoomBurst: number;
    /** Handheld vibration. */
    shake: number;
    /** Lens aperture for depth of field. */
    aperture: number;
    /** Film grain amount. */
    grain: number;
    /** Lateral colour fringing. */
    aberration: number;
    /** Atmospheric haze density. */
    haze: number;
    /** Freeze time while keeping the exposure on screen. */
    paused: boolean;
}

export const defaultParams = (): Params => ({
    speed: 1,
    shutter: 0.12,
    trail: 0.9,
    persistence: 0.55,
    bloom: 0.08,
    exposure: 1,
    cameraHeight: 1.1,
    cameraLane: 0.62,
    cameraLead: -22,
    density: 0.32,
    palette: 'olympic',
    zoomBurst: 0.15,
    shake: 0.4,
    aperture: 0.4,
    grain: 0.5,
    aberration: 0.5,
    haze: 0.45,
    paused: false,
});

/** Linear RGB, roughly the five ring colours with the black ring as a pale, cold light. */
export const palettes: Record<
    PaletteName,
    readonly (readonly [number, number, number])[]
> = {
    olympic: [
        [0.0, 0.24, 0.62],
        [0.97, 0.44, 0.04],
        [0.62, 0.68, 0.78],
        [0.0, 0.4, 0.09],
        [0.86, 0.035, 0.08],
    ],
    sodium: [
        [1.0, 0.52, 0.16],
        [1.0, 0.74, 0.44],
        [1.0, 0.36, 0.08],
        [0.92, 0.86, 0.8],
        [1.0, 0.62, 0.28],
    ],
    nocturne: [
        [0.5, 0.66, 1.0],
        [0.16, 0.38, 1.0],
        [0.9, 0.95, 1.0],
        [0.26, 0.86, 0.92],
        [0.64, 0.46, 1.0],
    ],
    ember: [
        [1.0, 0.14, 0.06],
        [1.0, 0.42, 0.05],
        [1.0, 0.05, 0.3],
        [0.95, 0.78, 0.58],
        [0.62, 0.04, 0.02],
    ],
};

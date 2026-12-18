/**
 * The camera rig: a tracking shot that runs with the pack.
 *
 * It rides along the oval at a lead relative to the pack, drifts across lanes and in height, leans
 * into the bends and looks ahead along the track. Every input eases in, so it feels like a heavy
 * rig rather than a cursor. Poses are kept in a short history so the exposure can ask where the
 * camera was at any moment of the open shutter; handheld shake is analytic in time so it can be
 * sampled finer than the frame rate.
 */
import { mat4, vec3 } from 'wgpu-matrix';
import type { Params } from './params.ts';
import {
    curvatureAt,
    INNER,
    laneCenter,
    OUTER,
    perimeter,
    trackPoint,
} from './track.ts';
import { KEYS, type Uniforms } from './uniforms.ts';

interface Pose {
    time: number;
    eye: Float32Array;
    forward: Float32Array;
    lean: number;
    fov: number;
    /** Off-axis lens shift in NDC, which moves the vanishing point off the frame's centre. */
    shiftX: number;
    shiftY: number;
}

const HISTORY = 240;
const NEAR = 0.08;
const FAR = 2000;
const UP = vec3.fromValues(0, 1, 0);

const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

export interface RigInput {
    dt: number;
    time: number;
    packPhase: number;
    /** Pack speed in m/s. */
    speed: number;
    intensity: number;
    /** Pointer in [-1, 1], +y up. */
    pointer: readonly [number, number];
    /** 1 normally, small under reduced motion. */
    motion: number;
}

export function createRig() {
    const poses: Pose[] = Array.from({ length: HISTORY }, () => ({
        time: -Infinity,
        eye: vec3.create(),
        forward: vec3.create(0, 0, 1),
        lean: 0,
        fov: 0.9,
        shiftX: 0,
        shiftY: 0,
    }));
    let head = -1;

    const s = {
        lead: -16,
        across: 0.62,
        height: 1.1,
        lookYaw: 0,
        lookPitch: 0,
        lean: 0,
        fov: 0.9,
        shiftX: 0,
        shiftY: 0,
        lastArc: 0,
        velocity: 0,
    };
    const eye = vec3.create();
    const ahead = vec3.create();
    const pack = vec3.create();
    const forward = vec3.create();
    const right = vec3.create();
    const scratch = vec3.create();
    let initialised = false;

    function update(input: RigInput, params: Params) {
        const { dt, time, intensity, motion } = input;
        const k = Math.pow(intensity, 1.3);

        // Lead relative to the pack: overtaking when pushed, letting the runners come back when calm.
        const wanderLead =
            5 * Math.sin(time * 0.071) + 3 * Math.sin(time * 0.023 + 2);
        // Pushing carries the camera into the pack, through the trails, to run among the lights.
        const leadGoal =
            params.cameraLead * (1 - k) +
            3 * k +
            wanderLead * motion * (1 - 0.6 * k);
        s.lead += (leadGoal - s.lead) * ease(0.5, dt);

        // Drift across the lanes, sweeping through them when pushed.
        const wanderAcross =
            0.22 * Math.sin(time * 0.113 + 1) +
            0.12 * Math.sin(time * 0.291) +
            k * 0.35 * Math.sin(time * 0.47);
        const acrossGoal = Math.min(
            Math.max(params.cameraLane + wanderAcross * motion, -0.25),
            1.08
        );
        s.across += (acrossGoal - s.across) * ease(0.8, dt);
        const radius = INNER + s.across * (OUTER - INNER);

        const heightGoal = Math.max(
            0.18,
            params.cameraHeight * (1 - 0.5 * k) +
                0.3 * Math.sin(time * 0.17) * motion
        );
        s.height += (heightGoal - s.height) * ease(1.0, dt);

        const arc = input.packPhase * perimeter(radius) + s.lead;
        trackPoint(radius, arc, s.height, eye);

        // Speed of the eye along the track, for the lean.
        if (initialised && dt > 0) {
            const travelled = vec3.distance(eye, poses[head]!.eye);
            s.velocity += (travelled / dt - s.velocity) * ease(4, dt);
        }

        // Look ahead along the curve, slightly inside, and toward the pack while it is in front.
        const reach = 13 + 20 * k;
        trackPoint(
            radius - 1.4 - 2.5 * k,
            arc + reach,
            s.height * 0.55 + 0.45 + reach * 0.13 * (1 - 0.5 * k),
            ahead
        );
        const packRadius = laneCenter(1.2);
        trackPoint(
            packRadius,
            input.packPhase * perimeter(packRadius),
            1.0,
            pack
        );
        const behind = Math.min(Math.max((-s.lead - 4) / 30, 0), 1) * (1 - k);
        vec3.lerp(ahead, pack, behind * 0.35, ahead);
        vec3.normalize(vec3.subtract(ahead, eye, forward), forward);

        // The pointer turns the head a little; it eases in like a heavy rig.
        s.lookYaw += (-input.pointer[0] * 0.34 - s.lookYaw) * ease(2.4, dt);
        s.lookPitch += (input.pointer[1] * 0.17 - s.lookPitch) * ease(2.4, dt);
        turn(forward, s.lookYaw, s.lookPitch);

        // Lean into the bend like a car, anticipating it slightly.
        const curvature = curvatureAt(radius, arc + reach * 0.4);
        const v = Math.max(s.velocity, 0);
        const bank = Math.min(Math.atan((v * v * curvature) / 9.81) * 0.5, 0.3);
        const leanGoal = bank * motion - input.pointer[0] * 0.035 * motion;
        s.lean += (leanGoal - s.lean) * ease(1.4, dt);

        const fovGoal = ((48 + 24 * k) * Math.PI) / 180;
        s.fov += (fovGoal - s.fov) * ease(1.2, dt);

        // Compose on thirds: the vanishing point drifts to the right third and below the middle, so
        // speed reads as a diagonal rather than a tunnel.
        const shiftXGoal =
            (0.3 + 0.12 * k + 0.06 * Math.sin(time * 0.05)) * motion +
            input.pointer[0] * 0.08;
        const shiftYGoal = (-0.12 - 0.1 * k) * motion;
        s.shiftX += (shiftXGoal - s.shiftX) * ease(0.6, dt);
        s.shiftY += (shiftYGoal - s.shiftY) * ease(0.6, dt);

        head = (head + 1) % HISTORY;
        const pose = poses[head]!;
        pose.time = time;
        vec3.copy(eye, pose.eye);
        vec3.copy(forward, pose.forward);
        pose.lean = s.lean;
        pose.fov = s.fov;
        pose.shiftX = s.shiftX;
        pose.shiftY = s.shiftY;

        if (!initialised) {
            for (const p of poses) {
                p.time = time;
                vec3.copy(eye, p.eye);
                vec3.copy(forward, p.forward);
                p.lean = s.lean;
                p.fov = s.fov;
                p.shiftX = s.shiftX;
                p.shiftY = s.shiftY;
            }
            initialised = true;
        }
        return { packCenter: pack };
    }

    /** Rotates `dir` by yaw around world up, then pitch around its own right axis. */
    function turn(dir: Float32Array, yaw: number, pitch: number) {
        const cy = Math.cos(yaw);
        const sy = Math.sin(yaw);
        const x = dir[0]! * cy + dir[2]! * sy;
        const z = -dir[0]! * sy + dir[2]! * cy;
        dir[0] = x;
        dir[2] = z;
        vec3.normalize(vec3.cross(dir, UP, right), right);
        const cp = Math.cos(pitch);
        const sp = Math.sin(pitch);
        // Rodrigues around `right`; right ⟂ dir so the formula reduces to a 2D rotation.
        vec3.cross(right, dir, scratch);
        vec3.scale(dir, cp, dir);
        vec3.addScaled(dir, scratch, sp, dir);
        vec3.normalize(dir, dir);
    }

    /** Where the rig was at `time`, linearly between recorded poses. */
    function sample(time: number, out: Pose) {
        let i = head;
        for (let n = 0; n < HISTORY - 1; n++) {
            const prev = (i - 1 + HISTORY) % HISTORY;
            if (poses[i]!.time <= time || poses[prev]!.time === -Infinity)
                break;
            if (poses[prev]!.time <= time) {
                const a = poses[prev]!;
                const b = poses[i]!;
                const span = b.time - a.time;
                const f = span > 0 ? (time - a.time) / span : 1;
                vec3.lerp(a.eye, b.eye, f, out.eye);
                vec3.lerp(a.forward, b.forward, f, out.forward);
                vec3.normalize(out.forward, out.forward);
                out.lean = a.lean + (b.lean - a.lean) * f;
                out.fov = a.fov + (b.fov - a.fov) * f;
                out.shiftX = a.shiftX + (b.shiftX - a.shiftX) * f;
                out.shiftY = a.shiftY + (b.shiftY - a.shiftY) * f;
                return out;
            }
            i = prev;
        }
        const p = poses[i]!;
        vec3.copy(p.eye, out.eye);
        vec3.copy(p.forward, out.forward);
        out.lean = p.lean;
        out.fov = p.fov;
        out.shiftX = p.shiftX;
        out.shiftY = p.shiftY;
        return out;
    }

    /** Handheld vibration, a sum of incommensurate waves so it never visibly repeats. */
    function shake(time: number, amount: number, out: number[]) {
        out[0] =
            amount *
            (Math.sin(time * 2.9) * 0.5 +
                Math.sin(time * 4.7 + 1.1) * 0.3 +
                Math.sin(time * 7.3 + 2.3) * 0.2);
        out[1] =
            amount *
            (Math.sin(time * 3.4 + 0.4) * 0.5 +
                Math.sin(time * 5.9 + 2.9) * 0.3 +
                Math.sin(time * 1.9 + 1.7) * 0.2);
        // Slow breathing sway on top.
        out[0] += amount * 0.6 * Math.sin(time * 0.9 + 0.3);
        out[1] += amount * 0.4 * Math.sin(time * 0.7 + 1.9);
        return out;
    }

    const keyPose: Pose = {
        time: 0,
        eye: vec3.create(),
        forward: vec3.create(),
        lean: 0,
        fov: 0.9,
        shiftX: 0,
        shiftY: 0,
    };
    const view = mat4.create();
    const projection = mat4.create();
    const view0 = mat4.create();
    const projection0 = mat4.create();
    const target = vec3.create();
    const up = vec3.create();
    const jolt = [0, 0];

    /**
     * Writes the camera at KEYS moments spread over the open shutter into the exposure uniform's
     * host copy, and returns the current view and projection for modules that want them.
     */
    function writeKeys(
        uniforms: Uniforms,
        options: {
            time: number;
            shutter: number;
            aspect: number;
            height: number;
            zoomBurst: number;
            shakeAmount: number;
        }
    ) {
        for (let j = 0; j < KEYS; j++) {
            const f = j / (KEYS - 1);
            const t = options.time - f * options.shutter;
            const pose = sample(t, keyPose);
            shake(t, options.shakeAmount, jolt);
            vec3.copy(pose.forward, forward);
            turn(forward, jolt[0]!, jolt[1]!);

            vec3.add(pose.eye, forward, target);
            vec3.normalize(vec3.cross(forward, UP, right), right);
            vec3.cross(right, forward, up);
            vec3.scale(up, Math.cos(pose.lean), up);
            vec3.addScaled(up, right, -Math.sin(pose.lean), up);

            // A zoom during the exposure: the lens was wider when the shutter opened.
            const fov = Math.min(pose.fov * (1 + options.zoomBurst * f), 2.6);
            mat4.perspective(fov, options.aspect, NEAR, FAR, projection);
            // Lens shift (an off-axis frustum): the third column adds a constant NDC offset at every
            // depth, so the picture slides without any change in perspective.
            projection[8] = -pose.shiftX;
            projection[9] = -pose.shiftY;
            mat4.lookAt(pose.eye, target, up, view);
            mat4.multiply(projection, view, uniforms.key(j));
            if (j === 0) {
                mat4.copy(view, view0);
                mat4.copy(projection, projection0);
                mat4.invert(uniforms.key(0), uniforms.invViewProj());
                const host = uniforms.exposureHost;
                const o = uniforms.offsets;
                host[o.eye] = pose.eye[0]!;
                host[o.eye + 1] = pose.eye[1]!;
                host[o.eye + 2] = pose.eye[2]!;
                host[o.focal] = projection[5]! * options.height * 0.5;
            }
        }
        return {
            view: view0,
            projection: projection0,
            eye: uniforms.exposureHost.subarray(
                uniforms.offsets.eye,
                uniforms.offsets.eye + 3
            ),
        };
    }

    return {
        update,
        writeKeys,
        get lead() {
            return s.lead;
        },
    };
}

export type Rig = ReturnType<typeof createRig>;

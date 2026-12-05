# lekko · long exposure

A real-time, generative long-exposure photograph of a night race. Runners are luminous particles
on the lanes of a procedural stadium; the camera runs with the pack, leans through the bends and,
when pushed, drives into the pack until the track dissolves into streaks. It's the follow-up to the
rings → track morph (`components/banner/RunningTrack.tsx`).

Built with TypeScript, React, Vite, [TypeGPU](https://docs.swmansion.com/TypeGPU/) and
[TypeGPU Kit](https://docs.swmansion.com/typegpu-kit/). Needs a browser with WebGPU.

```bash
pnpm install
pnpm dev          # http://localhost:5173, add ?debug to open the panel
pnpm build        # type-check + production build into dist/
pnpm test:gpu     # every shader on a real GPU through dawn.node, checks for WebGPU errors
pnpm frames       # same, and writes calm / rising / flat-out / releasing / settled PNGs to frames/
```

## Interaction

- **Pointer**: turns the camera's head a little, with inertia.
- **Press and hold, Space, or scroll**: accelerate. Speed, shutter, trail length, light persistence,
  zoom burst, shake and field of view all rise together. Letting go eases back to calm over a few seconds.
- **D** or the `parametry` button: debug panel. **P**: pause (the exposure stays on screen).
- `prefers-reduced-motion`: everything slows to about a tenth, the push is capped, and longer exposures
  keep the frame photographic rather than static.

## How a frame is made

```
compute   particles.ts   runners advance along their own lane outlines (GPU only, no readback)
render    stadium.ts     sky, infield, track, apron, LED boards, stands, roof → surfaces + depth
render    streaks.ts     runner lights and stadium lamps as ribbons through the open shutter → streaks
render    shutter.ts     surfaces smeared along the camera's path + streaks, onto ping-pong "film"
kit       look.ts        depth of field → bloom → ACES tone, colour fringing, split tone, grain
```

- **Analytic shutter** (`streaks.ts`): the camera rig (`camera.ts`) records its poses and evaluates
  16 view-projection matrices spread over the open shutter, with handheld shake sampled analytically
  between frames and an optional zoom during the exposure. Each light is a ribbon of 28 points; point
  _f_ is where the light was _f_ of the way back in time, projected through the camera as it was then.
  Camera travel, banking, shake and zoom therefore bend every streak the way they would on film, and
  a light moving with the camera stays sharp while the stadium smears. Runners also leave a longer,
  fading light-painting trail along their lane (`trail`), separate from the shutter.
- **Directional blur for surfaces** (`shutter.ts`): each pixel is rebuilt in the world from depth and
  re-projected through the same 16 matrices, and the picture is gathered along that path (6–28 jittered
  taps by shutter length). It follows the real camera motion; it is not a screen-wide blur.
- **Temporal accumulation**: two `rgba16float` textures alternate as "film"; each frame keeps the
  brighter of itself and a fading copy of the last (lighten-mode stacking), frame-rate independent.
- **Photographic irregularities**: log-normal brightness, varied widths, ribbons that taper and fade like
  afterglow, sway and stride bob anchored to the ground they cover, PWM LED dashes, hot cores burning to
  white, energy spreading over long streaks, near-lens fade, haze attenuation.
- **Kit modules**: `web.surface`, `frames`, `targets`, `memo`, `cameras.custom` (feeds depth of
  field), `dof`, `bloom`, `finish` with a custom grade, `tone`, and `profiler` + `dynamicResolution`
  for adaptive resolution on GPU timestamps (with a frame-time fallback when `timestamp-query` is
  missing). Randomness in shaders comes from `@typegpu/noise`.

## Files

| File                      | Role                                                                     |
| ------------------------- | ------------------------------------------------------------------------ |
| `src/engine/engine.ts`    | Web host: device, canvas surface, input, frame loop, teardown            |
| `src/engine/scene.ts`     | The scene on any root and surface: uniforms, passes, adaptive resolution |
| `src/engine/track.ts`     | IAAF stadium geometry, shared by the CPU and GPU                         |
| `src/engine/camera.ts`    | Inertial tracking-shot rig, pose history, shutter keys, lens shift       |
| `src/engine/input.ts`     | Pointer, hold, wheel and Space reduced to `pointer` and `intensity`      |
| `src/engine/particles.ts` | Runner particles and their compute kernel                                |
| `src/engine/streaks.ts`   | Light ribbons through the shutter, runners and stadium lamps             |
| `src/engine/stadium.ts`   | Procedural stadium bands and sky                                         |
| `src/engine/shutter.ts`   | Camera-path gather and ping-pong film                                    |
| `src/engine/look.ts`      | Depth of field, bloom, final pass and grade                              |
| `src/engine/params.ts`    | Live settings and palettes                                               |
| `src/ui/DebugPanel.tsx`   | Minimal panel writing straight into the live settings                    |

The project is standalone: the root Next.js app's `tsc`, Vitest and Docker build ignore `experiments/`.
TypeScript here is `tsover` (aliased as `typescript`) so vector operators in `'use gpu'` code type-check.

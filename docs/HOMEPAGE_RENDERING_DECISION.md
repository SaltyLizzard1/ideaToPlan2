# Homepage hero: rendering decision and benchmark record

Decided 23 December 2026 by Liz. Status: **architecture settled, one validation run outstanding.**

## Decision

The five-display hero uses **optimized CSS 3D**. WebGL (Three.js) is not adopted and Blender is not used.
Two lighter versions are kept: **lite** (chosen automatically on slow devices) and **reduced motion** (still).

## Why

- For one display, optimized CSS matched WebGL on both devices, with about 140 KB less JavaScript.
- The approved carousel was slow because all five displays animated at once and because of nested
  reflections, not because of CSS 3D itself. Removing that work brought it close to 60 fps.
- Page copy, navigation and inquiry links stay ordinary HTML.

## Accepted baseline (frames per second, 60 Hz screens)

| Version | Lenovo X1 Carbon, Iris Xe | Samsung S26 Ultra, Adreno 840 |
|---|---|---|
| Approved carousel, before optimization | 11.1 | about 18 at rest (run interrupted) |
| **Optimized carousel** | **58.6** | **outstanding**: 58.7 at rest from an interrupted run |
| **Lite carousel** | **59.9** | **58.7** |

Optimized carousel, Lenovo, in detail: 59.9 at rest (0.1% of refreshes missed), 54.7 while moving (8.8% missed),
one frame over 50 ms in 51 seconds, no main-thread time in long frames, animation ready in 1,008 ms.

One display (QYLAT Analytics):

| Version | Lenovo | Samsung | JavaScript, Lenovo / Samsung |
|---|---|---|---|
| Current CSS | 32.5 | 35.8 | 232 / 230 KB |
| Optimized CSS | 60 | 58.8 | 185 / 183 KB |
| WebGL | 60 | 59.9 | 326 / 323 KB |

## Limits of this evidence

- One valid run per version and device. Load times are indicative only.
- Both screens ran at 60 Hz. Nothing was measured at 120 Hz.
- GPU use and total browser memory were not recorded on the devices.
- About 8 to 9% of refreshes are missed while displays move: optimized on the Lenovo, lite on the Samsung.
  They are mostly single skipped frames. The cause is not known.

## Analytics motion

Liz chose study **B, cinematic data visualization**, on 23 December 2026. It is now the Analytics animation in
`/carousel-refined`. One synthetic sequence (`components/analytics-motion/sequence.ts`) drives the bars, the weekly
total line and the printed total. Study A stays at `/analytics-motion/a` for reference.

On a test machine without a graphics chip, the Analytics hold ran at 25.7 fps with B and 30.6 fps in the optimized
baseline; the whole carousel showed no difference. **B has not been measured on the Lenovo or Samsung.**

### Live dashboard (23 December 2026, awaiting review)

At Liz's direction the donut, shares and five-week totals now follow the same bars, and the navigation has icons.
Files: `components/analytics-motion/dashboard.tsx`, variant `live`. The Trends and Distribution panels stay still.

After Liz's review the donut no longer lifts: from a tilted screen the lift slid the circle almost 4 px. Its shadow and
rim layers are gone, and all numbers change together when the bars land instead of counting, which read as flashing.

The bars (`bars.tsx`) are now drawn as one SVG with a front, side and top in flat shades, and the donut has a drawn
edge. Neither uses separate CSS 3D faces. The bars, line and donut are painted at twice their size and halved, because
the browser painted them too coarsely in the tilted screen.

Analytics hold, test machine without a graphics chip, four runs each: baseline 28.2 fps, B 23.7, live 27.8 (absolute
figures vary between sessions; compare only within one). Not
measured on either device.

Before launch, remove what the choice made redundant: study A, the lab routes and the single-refresh chart in
`components/carousel-refined/AnalyticsRefined.tsx`.

## Outstanding validation

- [ ] Samsung S26 Ultra: one clean run of the optimized carousel, during launch testing. The earlier run stopped
      after about 28 seconds, which matches a 30-second screen timeout. The benchmark now asks the phone to keep its screen on.
- [ ] Both devices: refined version against the optimized baseline.

## Where things are

| Route under /prototype/analytics-lab | Purpose |
|---|---|
| `/` | Index and benchmark |
| `/carousel-refined` | Current creative version |
| `/carousel-optimized` | Performance baseline. Do not change its behavior. |
| `/carousel` | Approved carousel before optimization |
| `/css`, `/css-optimized`, `/webgl` | One-display comparison |

`/prototype/exhibit-3d` is the approved prototype and is unchanged. The WebGL files and the `three` package serve only
the comparison; remove them before launch if the comparison is no longer needed.

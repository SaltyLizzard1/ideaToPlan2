# Homepage: recorded creative requirements

**The shared design specification is the Google Doc "08 — IdeaToPlan Homepage Creative & Technical Specification", in the same
Drive folder as documents 05 to 07. Read it before design work and update it after every creative iteration.** This
repository is the technical source of truth.

Recorded 23 December 2026 from Liz's brief. **Built and awaiting creative approval** on
`/prototype/analytics-lab/carousel-refined`. See HOMEPAGE_RENDERING_DECISION.md for the performance record.

Constraints that apply to both: no Blender, no WebGL conversion at this stage, no production
deployment or merge, no unrelated refactoring, approved prototype and benchmark baseline preserved.

## 1. QYLAT Analytics chart refinement

- Introduce distinct, complementary colors consistent with the existing palette.
- Maintain visible separation between individual bars throughout the animation.
- Reduce excessive glow and visual merging.
- Explore subtle, staggered rising and falling values to communicate changing data.
- Keep all elements anchored to their respective chart positions.
- Introduce a brief moment of stillness so the viewer can appreciate the dimensional effect.
- Motion must communicate the capability, not simply demonstrate animation.

## 2. IdeaToPlan logo entrance

- Animate the staircase drawing itself progressively from bottom to top.
- Illuminate the yellow dot when the final step is reached.
- Finish with one or two subtle pulses before settling into a static logo.
- Approximately 1.5 seconds, using lightweight SVG animation.
- Play once on initial arrival without delaying access to the page.
- Provide a static reduced-motion alternative.

# Homepage hero: handoff (28 December 2026)

Start here if you are picking this work up in a new session.

## Where things are

- Branch: `concept/steady-carousel` (built on `concept/qylat-calculator`). Nothing here is merged. `master` deploys production: never push it.
- Everything is an unindexed prototype under `/prototype/analytics-lab/`.
- Main hero preview: `/carousel-refined`. It still shows the first QYLAT version.
- Latest QYLAT version: `/qylat-choices` (`components/choices/`). **Awaiting Liz's answer:** may it replace the QYLAT
  display in the main hero preview?
- Newest: `/carousel-steady` (`components/carousel-steady/`). Displays hold still, every screen carries a title, and a
  click opens any screen full screen with a guided walk-through. **Awaiting Liz's review**, titles included. It is switched
  on by the `steady` prop of `OptimizedCarousel`; without the prop the engine behaves as before. Next after approval: a
  deeper 3D look.
- Protected speed baseline: `/carousel-optimized`. Do not change its behavior.

| Display | Status |
| --- | --- |
| QYLAT Analytics | Approved |
| n8n (fifth version) | Awaiting Liz's review |
| QYLAT website, two choices | Awaiting Liz's review |
| Planning engine, media tooling | Motion proposed, not approved, not built |
| Logo entrance | Awaiting Liz's review |
| Rest of the homepage | Not started; needs approval of the full hero |

Other QYLAT versions, kept for comparison: `/qylat-questions`, `/qylat-quiz`, `/qylat-idea`, `/qylat-journey`,
`/qylat-concept`, `/qylat-still`, `/qylat-profile`.

## Read before changing anything

1. `AGENTS.md`: this Next.js version differs from what you may know.
2. `docs/HOMEPAGE_SIGNATURE_MOTIONS.md`: every version, what was rejected and why.
3. Google Doc "08 — IdeaToPlan Homepage Creative & Technical Specification": the shared design specification. Update it
   after every creative iteration. GitHub is the technical source of truth.

## Liz's rules

- No production deployment, no merge, no changes to the planning application, Stripe, production database or n8n workflows.
- No changes to the QYLAT or QYLAT Analytics repositories as part of this work.
- Show a preview and stop for approval before going further. One step at a time.
- Never invent business results. No bookings, customers or engagement. Example data stays labelled on screen.
- Do not publish the 163 of 163 reconciliation claim without fresh evidence.
- No new dependencies, WebGL or Blender without approval. Third-party logos: official files from Liz only.
- Report failed builds and commands with their cause.
- Commit author and committer: liz <lizalfond@gmail.com>.

## Design rules learned the hard way

- Nothing a visitor must read goes below 24 units in the 1280-unit display drawing. Check it on a phone.
- Use QYLAT's real colors and heading font. The carousel brightens screens, so colors go through `V()` in
  `components/quizwalk/QuizWalk.tsx`. A correcting CSS filter halved the frame rate.
- No bright yellow blocks, no brown block sides, no flow charts, no floating graphics.
- Show what a person said before showing the result.
- Only the front display animates. Keep the lite and reduced-motion versions, which show the finished state.

## How a display is built

`frame(t, bo)` returns every attribute for a moment in time; `usePlayback` (`components/runway/`) plays it once per visit
and writes only what changed. `HeroCarousel.tsx` picks the QYLAT version through its `concept` prop. To put the two choices
version in the main hero, make `"choices"` the default there, then test `/carousel-refined`.

## Still open

- Lenovo and Samsung speed tests of the current hero.
- Official logo files for n8n, Stripe, Claude, Perplexity and Gmail.
- Which inquiry email address to use.
- Undecided review fixes: replay control on n8n, header visibility in short windows, marker names on hover and focus, and
  "Homepage prototype" in the "Let's talk" email subject.
- Seen on the live QYLAT site, not changed: the results page header covers the top of the first match card; the $40 Leap
  Session is still for sale; assessment figures have no stored sources.
- Before launch: remove the lab routes and the unused versions.

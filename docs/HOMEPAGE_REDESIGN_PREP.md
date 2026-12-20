# Homepage redesign prep (read-only inventory)

20 December 2026. Branch feature/case-study-qylat-analytics. Nothing here is
implemented. The homepage, planning app, Stripe flow and API routes are unchanged.

## What the homepage is today

`app/page.tsx` is a client component ("use client") that renders, in order:
Hero, HowItWorks (`#how-it-works`), SamplePlanExcerpts, the "What Are You Built
to Do?" block (`#assessment`), IdeaToPlan (`#pricing`, intake and payment
return), Footer. Every section is wrapped in ScrollReveal.

## Load-bearing dependencies (must keep working)

| Dependency | Where | Why it matters |
|---|---|---|
| Stripe return with `?session_id=` | `components/IdeaToPlan.tsx` reads it, calls `/api/verify-payment`, shows the intake form, then `history.replaceState` to `location.pathname` | Stripe Payment Links return buyers to `/`. The return URL lives in the Stripe Dashboard, not the code. Liz confirms it (view only) before anything moves. |
| GA4 purchase event | `IdeaToPlan.tsx`, deduplicated by `session_id` | Moves with the component. |
| `#pricing` anchor | Header (`PLAN_HREF`), Hero, HowItWorks, Footer, `app/sample-plan`, `next.config.ts` redirect `/sample-plan -> /#pricing`, four QYLAT links | Fragments never reach the server, so a move needs a client-side forward. |
| `#how-it-works` anchor | Header and Footer nav | Same. |
| `ScrollManager` | `app/layout.tsx` | Handles same-page anchor scrolling under the sticky header; works on any path. |
| `/assessment`, `/results/[id]` | emails, n8n, QYLAT | Untouched by a homepage change. |
| `useCheckoutRedirect` | IdeaToPlan, PlanChooser | Keeps the pay button honest after Back from Stripe; moves with them. |

## Reusable as-is for a services homepage

- Layout and tokens: `page-container`, `measure`, `measure-text`, `section-y`,
  `card-pad`, `grid-gap`, colour and spacing tokens in `app/globals.css`.
- `Header` and `Footer` (nav arrays need new entries, nothing else).
- `AnimatedLogo`, `ScrollReveal`, `Portal`, `ShareButtons`.
- `.cta-shimmer` / `.gold-border` primary button.
- New on this branch: `InquiryCTA` + `lib/inquiry.ts` (one setting for the
  inquiry address), `components/case-study/ArchitectureDiagram.tsx` pattern,
  `lib/caseStudies.ts` evidence classes and screenshot slots.
- Server-side: `lib/leadNotification.ts` (record once, notify once) if a form
  replaces the mailto later.

## Plan-app specific (moves intact to /plan, not reused)

Hero, HowItWorks, SamplePlanExcerpts, IdeaToPlan, PlanChooser, VisaWaitlistModal,
AutoGrowTextarea, `lib/plans.ts`, `lib/stripe.ts`, `lib/intakeState.ts`.

## Unused components found

`AssessmentLoader` and `PlanChooser` are not imported by any page. Leave them;
confirm before removing.

## Order when the redesign is approved (I3 then I4, per doc 05)

1. `/plan` renders today's homepage unchanged.
2. `next.config.ts` redirect: `/` with query `session_id` -> `/plan` (query kept).
   Small client forward on `/` for `#pricing` and `#how-it-works`.
3. Repoint `/sample-plan` redirect and Header/Footer/Hero links to `/plan#pricing`.
4. Stripe test-mode payment on a preview: pay, return, verify, intake, delivery.
5. Only then the new services homepage at `/`.

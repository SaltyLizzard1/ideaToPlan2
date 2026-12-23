# One capability, one signature motion: proposal

23 December 2026. Analytics is approved. **n8n is built and awaiting review.** The other three are proposals only. Titles and copy stay as approved.
Everything shown would remain labelled synthetic or illustrative.

| Display | Capability to demonstrate | Signature motion |
|---|---|---|
| n8n | Automation that checks its own work and waits for a person | One plan is drafted, checked, corrected, checked again, approved by a person, then delivered |
| IdeaToPlan | Scattered answers become a structured plan | Intake answers leave the form one at a time and land in the plan section each one informs, which fills in |
| Media | A tool shaped around one team's process | A playhead crosses the timeline; each clip lifts as it plays and the preview shows that clip |
| QYLAT website | A visitor is guided to the right next step | A quiz answer is chosen, the matching card rises, and the path ends at Work With Me |

To confirm before building:

- QYLAT website: does the quiz lead to a recommendation? If not, show the real path.

Suggested order: n8n, IdeaToPlan, QYLAT website, Media. Each gets the same checks as Analytics.

## n8n: built

Matches the live workflows as read on 23 December 2026: "Full Pipeline v2 with order gate" checks a plan, revises it once and
checks it again; "Plan Approval and Delivery" sends nothing until the approval is clicked. Neither workflow was changed.
The run is an illustration and says so on screen.

Files: `components/automation/story.ts` (everything as a function of time and lift), `Automation.tsx`, and
`components/carousel-refined/HeroCarousel.tsx`. Plays once per visit; pausing or leaving finishes it quickly. Lite and
reduced motion show the finished run.

While it is out during autoplay, test machine without a graphics chip, two runs each: baseline 39.4 fps,
new 31.1. Not measured on the Lenovo or Samsung.

# One capability, one signature motion: proposal

23 December 2026. Analytics is approved. **n8n is rebuilt and awaiting review.** The other three are proposals only. Titles and copy stay as approved.
Everything shown would remain labelled synthetic or illustrative.

| Display | Capability to demonstrate | Signature motion |
|---|---|---|
| n8n | Automation that checks its own work and waits for a person | An electric pulse carries one order through research, figures, writing, validation, one correction, a person's approval and delivery |
| IdeaToPlan | Scattered answers become a structured plan | Intake answers leave the form one at a time and land in the plan section each one informs, which fills in |
| Media | A tool shaped around one team's process | A playhead crosses the timeline; each clip lifts as it plays and the preview shows that clip |
| QYLAT website | One platform, several working features | Quiz, Calculator, Leap Log, My Story and Work With Me come out of the bright site in turn, and each does its job |

To confirm before building:


Suggested order: n8n, IdeaToPlan, QYLAT website, Media. Each gets the same checks as Analytics.

## n8n: second version, built

Liz did not approve the first version (solid colored blocks): it read as a presentation flowchart. This one is an
orchestration engine: nine glass modules with ports, curved cables and one electric pulse that carries the run.

**What is evidence and what is illustration.** The stages, their order, the single correction and the required approval
are those of the live workflows, read on 23 December 2026 and not changed: "Full Pipeline v2 with order gate" and "Plan
Approval and Delivery". The run itself (one unsupported claim, the timings, the approval) is an illustration, and the
screen says "Illustrative run, based on a real workflow". It is not a recording or a copy of the production workflow.

Files: `components/automation/engine.ts` (everything as a function of time and lift) and `Automation.tsx`. The pulse moves
only when the run does. Plays once per visit; pausing or leaving finishes it quickly. Lite and reduced motion show the
finished run.

**Longer hold.** The run lasts about 9 seconds, so this display stays in front 5.2 seconds longer than the others. The
carousel takes an optional `linger`; without it the timing is the baseline's (measured: other displays unchanged).

**Two levels of information.** Each module names the business function, then the technology under it. Every technology and
node type was read from the workflows or this repository; the sources are listed in `engine.ts`. The panel names the n8n
node type at work.

**Brand marks.** None is drawn. `components/automation/brands.ts` has slots for official files (n8n, Stripe, Perplexity,
Claude, Gmail); until they are added, names appear as text with neutral technical icons. The slots were tested with our own logo.

**Layout and type (24 December 2026).** One-line titles, three columns, 78 units between rows. At a 1280 px window titles
are 14 px and technical lines 10.2 px; at 1536 px, 16.8 and 12.2. One unit is under half a pixel on a laptop, so nothing a
visitor must read goes below 24 units. Phone titles are 7.6 px: still a limit.

**Connection states.** Waiting: blue-gray, dashed where the route is conditional. Executing: cyan-white pulse. Completed:
green. Correction: amber, until the corrected claim passes. Working modules are brightest; waiting ones are quieter.

**Performance**, test machine without a graphics chip. While n8n is out during autoplay, two runs each: baseline
34.5 fps, this 28.6. Whole carousel, one run each: laptop 31.4 and 30.9, phone 59.6 and 59.7. Not
measured on the Lenovo or Samsung.

## QYLAT website: calculator concept, awaiting approval (24 December 2026)

Proposed replacement for the five-feature version below, which implied bookings that have not happened. Route
`/prototype/analytics-lab/qylat-concept`; files `components/runway/model.ts` and `Runway.tsx`. The refined hero still shows
the five-feature version. Default costs, buffers and the month-by-month formula come from the QYLAT repository's
`components/LeapCalculator.tsx`; the $20,000 savings figure is an example and is labelled on screen. The proposed caption
is an override (`copy` in the carousel kit); approved copy in `capabilities.ts` is unchanged.

### Second concept: one person's path (24 December 2026, not approved, kept for comparison)

Route `/prototype/analytics-lab/qylat-journey`; files `components/journey/`. Last question of "What's Stopping You", then
the result, then the calculator that result links to. Checked in the QYLAT code: the Runway Builder result offers
"Discover Your Idea" first and "Open the Leap Calculator" second; questions, wording and scoring are the site's own
(`lib/leapTest.ts`), and the sixteen example answers are scored by the same rules at build time. Answers are not carried
into the calculator. Booking is an outbound link to Cal.com, so no booking is shown. The live result card sits on near black;
the display keeps it on the light page color. Playback for both concepts is shared in `components/runway/usePlayback.ts`.

### Third concept: the business idea (26 December 2026, not approved, kept for comparison)

Route `/prototype/analytics-lab/qylat-idea`; files `components/idea/`. Runway (9 to 11 months), "How will you earn abroad?",
two skills, then the match lifts forward with why it fits and one first step. The match is from Liz's own Discover Your
Idea result, approved by her on 26 December 2026, quoted and shortened. It is labelled Freelance on the site, so the
display says "Work for yourself". Only the two skills named in the result are shown; her selected answers are not
reconstructed. "Freedom & location independence" is a real choice in the assessment. The calculator has no link to the
assessment, so the question is a transition, not a button. Left out because no source is stored with them: income range,
saturation, "most consultants cannot offer" and "fewer than 15%". The result link is not recorded here.

### Fourth concept: ideas that extend the runway (26 December 2026, still only, set aside for the fifth)

Route `/prototype/analytics-lab/qylat-still`; file `components/unfold/Unfold.tsx`. One view: two skills, three ideas fanned
out with one lifted forward, and an example income that takes the runway from 11 months to 24. The titles and categories
are real matches from one of Liz's own results, read with her permission. The income is an example, not from the
assessment. The calculator really has this field and starts income in month 4 by default; the display runs the same loop.
The site does not pass the idea or an income between the tools, so the visitor types it. An earlier still, without the
runway, did not connect the story (commit ce93379). Nothing animates until the still is approved.

### Fifth concept: answers lead to an idea (26 December 2026, still only, not approved)

Route `/prototype/analytics-lab/qylat-profile`; files `components/assessment/demo.ts` and `Profile.tsx`. A local
demonstration of the five-step assessment. The questions and choices are the site's own. The profile is a sample and the
results are simulated: written by hand to the August 2026 matching instructions and checked against them, not produced by
the live workflow. Missing locally: the model call, the trend list, and confirmation that the live instructions still
match. Nothing was submitted, triggered, saved or sent. Income, saturation and price figures are left out. The screen says
"Illustrative profile, simulated results".

### Sixth concept: a person goes through the quiz (26 December 2026, kept as the optional walk-through)

Route `/prototype/analytics-lab/qylat-quiz`; files `components/quizwalk/`. A cursor answers the five real questions and the
match lifts forward. Liz's brief: copy the real questions, use the real colors, re-enact a user. Questions, choices, limits
and wording are generated from the QYLAT repository (`app/assessment/page.tsx`); the first question shows 12 of its 28
choices. Answers are a sample and labelled. The match is real, from one of Liz's own results, shortened; its reason names
the two skills chosen on screen. Colors are the site's own: the carousel brightens screens, so each color is corrected for
that. A correcting CSS filter was tried and halved the frame rate. No brown block sides; depth is a soft gray shadow.

### Seventh concept: three questions (27 December 2026, look approved; it showed answers without the reasoning)

Route `/prototype/analytics-lab/qylat-questions`; files `components/questions/`. Liz's idea: show the decisions a
visitor makes. "Am I ready to go?" (What's Stopping You), "How long will my money last?" (Leap Calculator), "How will I
support myself?" (Discover Your Idea). The current question is clear, the others fade and keep their answers, and three
real matches fan out. The story takes 8 seconds and the display stays in front about 9. Planned next: an optional "See how it works" for each question that
pauses the carousel and opens the walk-through facing forward and larger. The first two answers are an example. No boxes,
arrows or fixed path: the calculator has no link to the assessment. "See how it works" is drawn but not clickable yet. The
figure 11 uses the plain font because the heading font draws it like the Roman numeral II.

### Eighth concept: two choices (28 December 2026, approved for preview, awaiting review)

Route `/prototype/analytics-lab/qylat-choices`; files `components/choices/`. Each result grows out of what the visitor said.
Two of sixteen quiz answers, then "Of 16 answers, money scored lowest" and the Runway Builder result with its two real
buttons. The calculator is opened first and lands on 11 months; the visitor returns to the same two choices and picks
Discover Your Idea, enters skills and hours, and gets one real match with why it fits and a first step. The questions,
buttons, scoring and formula are the site's own. Nothing passes from the calculator to the assessment: the visitor goes
back and chooses. "See how it works" is left out here. The story takes 15 seconds; the display stays in front about 16.

## QYLAT website, first version: set aside (24 December 2026)

Liz's direction: a bright, recognizable site, with five features emerging: Quiz (engagement), Calculator (custom tools),
Leap Log (content management), My Story (brand storytelling), Work With Me (conversion). It replaces the quiz-path proposal.

The look comes from the live site: its hero photo, logo, sage header, gold buttons and headline (outlined, so no font is
added). My Story uses the site's own then-and-now photos. What the features show while working is an illustration.
The QYLAT repository was only read.

Files: `components/platform/tour.ts` and `Platform.tsx`, images in `public/prototype/qylat` (about 150 KB). It stays in
front 1.5 seconds longer than the baseline timing. Reduced motion and lite show all five features, finished and flat.
`OptimizedCarousel` now marks its lite state with a `data-lite` attribute; its behavior is unchanged.

Performance, test machine without a graphics chip. While QYLAT is out during autoplay, two runs each: baseline
32.2 fps, this 29.6. Whole carousel, one run each: laptop 33.6 and 31, phone 59.8 and 59.6.

## Steady carousel: awaiting review (28 December 2026)

A reviewer found the carousel rocky, hard to click and unclear about what each screen shows. Causes found in the engine:
displays drifted while resting (42 px in 4 seconds on a 1280 px window), tilted after the mouse, treated a slightly shaky click as a
drag, and never received clicks on the side displays, because the flat track lay in front of them in 3D space.

`/carousel-steady` fixes these with one `steady` option: no drift (0 px), no tilt, 14 px before a press becomes a drag, one
eased move of 1.9 s (0.95 s from the controls), and a move under way is finished rather than reversed. The title sits in
each screen's top bar. A click opens a native `<dialog>` with the five offerings, three steps each, and the same drawings.

Proposed titles (in `components/carousel-steady/offerings.ts`; approved ones in `capabilities.ts` are untouched):
Marketing Dashboard, Video Production Tools, Interactive Websites, AI Business Plan Builder, Workflow Automation.

Checked: 30 of 30 clicks during a move open the display that was pressed; six window sizes, keyboard, reduced motion and lite.
Frame rate of a move on the test machine without a graphics chip is the same as before (about 18). Not measured on the Lenovo
or Samsung. The approved routes have identical positions before and after, and differ no more than one build differs from itself.

### QYLAT at full size: redesigned (28 December 2026, awaiting review)

Liz: the text on the opened QYLAT screen is "way too big" and should deliver better information. The carousel drawing is sized
for a small tilted screen and wastes a full-size one. `QylatDetail.tsx` replaces it in the full-screen view only: an overview of
the three tools, then the working behind each result (money answers and scores; monthly costs, savings and months; quiz answers
and matches). HTML in the site's own colors, no story animation. On phones it flows at its own size, result first.
The carousel itself still shows the short, large-type story.

## Portfolio: carousel plus one work page (28 December 2026, awaiting review)

Liz's decisions: the moving carousel stays; a clicked screen goes to that project's own place on a page, with detail and links
the screen cannot hold; nothing is told twice. So the carousel is the overview and `/portfolio/work` holds the detail, one
section per project (`#marketing-dashboard` is the first). Only that project is built. The other four still open full screen.
Figures come from the QYLAT Analytics case study. After approval: the other four sections, then background, how she works with a
client and contact, below the carousel. Not yet confirmed by Liz: using her awards and migration count, and saying that AI helps
write the code.

// The applications shown in the coverflow hero.
//
// `recording` stays null until a real screen recording exists. While it is
// null the window shows a temporary illustration drawn in code, labelled
// "Placeholder" in the title bar and inside the window. To use a recording,
// add a muted MP4 and a poster JPG under /public/prototype/ and fill it in.
// Recommended: 16:10 (1600x1000), 8 to 15 s, H.264, no audio, seamless loop, under 2 MB.
//
// `caseStudy` is only set where a case study page exists. Others show
// "Case study in preparation" rather than a dead link.

export type AppId = "analytics" | "planning" | "n8n" | "media" | "qylat";

export type FeaturedApp = {
  id: AppId;
  name: string;
  /** One factual line. No figures or claimed results. */
  line: string;
  /** Shown in the window's address bar. Illustrative. */
  address: string;
  caseStudy: string | null;
  recording: { src: string; poster: string } | null;
};

export const APPS: FeaturedApp[] = [
  {
    id: "analytics",
    name: "QYLAT Analytics",
    line: "Social and web reporting where the figures reconcile.",
    address: "analytics / overview",
    caseStudy: "/case-studies/qylat-analytics",
    recording: null,
  },
  {
    id: "planning",
    name: "IdeaToPlan planning engine",
    line: "An AI pipeline that turns an intake into a business plan.",
    address: "ideatoplan.to / plan",
    caseStudy: null,
    recording: null,
  },
  {
    id: "n8n",
    name: "n8n workflow automation",
    line: "Self-hosted workflows that run the plan pipeline end to end.",
    address: "n8n / workflows / plan-pipeline",
    caseStudy: null,
    recording: null,
  },
  {
    id: "media",
    name: "Media production tooling",
    line: "Footage stitching, transcription and captions.",
    address: "studio / editor",
    caseStudy: null,
    recording: null,
  },
  {
    id: "qylat",
    name: "QYLAT website",
    line: "Quiz, calculator, blog and email capture on one stack.",
    address: "quityourlifeandtravel.com",
    caseStudy: null,
    recording: null,
  },
];

/** How long each application stays in front during autoplay, in ms. */
export const DWELL_MS = 6500;

// Shared settings for case study pages.

// Every claim on a case study carries one of these. They are the evidence
// classes from doc 04, and the page shows them so a reader can tell what was
// checked in the code from what was recorded at the time.
export type Evidence = "verified" | "documented" | "reported";

export const EVIDENCE_LABEL: Record<Evidence, string> = {
  verified: "Verified in the repository",
  documented: "Documented engineering finding",
  reported: "Reported result",
};

export const EVIDENCE_NOTE: Record<Evidence, string> = {
  verified: "Checked directly in the source code, tests or schema, with the date it was checked.",
  documented: "Recorded in the project's engineering notes when the problem was found and fixed. Not re-run for this page.",
  reported: "Stated from records outside the repository. Not yet independently verified.",
};

// Screenshot slots for the QYLAT Analytics case study. Liz supplies or approves
// each image; until `src` is set, the slot shows a labelled placeholder on
// previews and local builds and is left out entirely on production.
export type ScreenshotSlot = {
  id: string;
  src: string | null; // path under /public, e.g. "/case-studies/qylat-analytics/links.png"
  width: number;
  height: number;
  alt: string;
  caption: string;
};

export const QYLAT_ANALYTICS_SCREENSHOTS: ScreenshotSlot[] = [
  {
    id: "links",
    src: null,
    width: 1600,
    height: 1000,
    alt: "Links page showing clicks split into human, uncertain, crawler and test",
    caption: "Tracked links, with every click classified and the counts shown side by side.",
  },
  {
    id: "cross-posted",
    src: null,
    width: 1600,
    height: 1000,
    alt: "A cross-posted post with its Instagram-only views labelled and combined views beside them",
    caption: "A cross-posted post: Instagram-only views labelled, combined views beside them.",
  },
  {
    id: "same-age",
    src: null,
    width: 1600,
    height: 1000,
    alt: "Recent posts compared at the same age",
    caption: "Recent posts compared at the same age, not by lifetime totals.",
  },
  {
    id: "platforms",
    src: null,
    width: 1600,
    height: 1000,
    alt: "Platforms overview across Instagram, Facebook, YouTube and the website",
    caption: "One overview across Instagram, Facebook, YouTube and the website.",
  },
];

// The page stays out of search results until Liz approves it: screenshots
// supplied, copy approved. Flip to true in the same change that adds the page
// to the sitemap.
export const QYLAT_ANALYTICS_PUBLISH_READY = false;

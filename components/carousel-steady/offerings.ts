import type { AppId } from "@/components/coverflow/apps";
import { RUN_MS } from "@/components/automation/engine";
import { CHOICES_MS } from "@/components/choices/model";

// Proposed wording for review (28 December 2026). The approved wording stays in
// carousel-optimized/capabilities.ts until Liz decides.
//
// Each title names what is on the screen. Each step points at one part of it.

/** x, y, width, height in the screen's 1280 x 800 units. */
export type View = [number, number, number, number];
export type Step = {
  title: string; text: string;
  /** What to bring closer. Phones always go closer; wide windows only where the drawing is small. */
  view: View; wide?: View;
  /** The part of the story to play, in ms. */
  play?: [number, number];
};
export type Offering = { title: string; value: string; evidence: string; intro: string; steps: Step[]; note: string };

export const WHOLE: View = [0, 0, 1280, 800];
const ILLUSTRATION = "Illustration. Recording to follow.";

export const OFFERINGS: Record<AppId, Offering> = {
  analytics: {
    title: "Marketing Dashboard",
    value: "Connect your systems. Trust your data.",
    evidence: "Portfolio: QYLAT Analytics",
    intro: "Your social and website numbers in one place, so you can see what is working.",
    note: "Illustration with made-up data.",
    steps: [
      { title: "Compare your channels", text: "Each channel sits side by side, week by week.", view: [276, 102, 656, 346], wide: [276, 102, 656, 346] },
      { title: "See each channel’s share", text: "One look shows how much of your audience each channel brings.", view: [932, 102, 316, 346], wide: [932, 102, 316, 346] },
      { title: "Skip the adding up", text: "Totals are worked out for you, with no spreadsheet to keep.", view: [592, 450, 340, 328], wide: [592, 450, 340, 328] },
    ],
  },
  media: {
    title: "Video Production Tools",
    value: "Purpose-built software for the way you work.",
    evidence: "Portfolio: Media production tooling",
    intro: "Less time stitching clips and typing captions, more time on the story.",
    note: ILLUSTRATION,
    steps: [
      { title: "Bring in your footage", text: "Clips are gathered and stitched in order on one timeline.", view: [100, 500, 640, 290], wide: [0, 500, 1280, 300] },
      { title: "Get the words", text: "Speech becomes a transcript, matched to the moment it was said.", view: [772, 16, 492, 466], wide: [772, 16, 492, 466] },
      { title: "Publish with captions", text: "Captions go on the vertical video, ready for social.", view: [440, 20, 330, 460], wide: [440, 20, 330, 460] },
    ],
  },
  qylat: {
    title: "Interactive Websites",
    value: "I build tools that turn people’s answers into practical next steps.",
    evidence: "Featured project: Quit Your Life and Travel",
    intro: "Your visitors answer a few questions and leave knowing what to do next.",
    note: "Example visitor.",
    steps: [
      { title: "Ask what matters", text: "The visitor’s answers show what is holding them back, and what to try next.", view: [556, 84, 624, 600], play: [0, 4300] },
      { title: "Do the math for them", text: "A calculator turns savings and costs into a clear number of months.", view: [556, 84, 624, 600], play: [4700, 8600] },
      { title: "End with a next step", text: "They get a match, why it fits, and one thing to do first.", view: [556, 84, 624, 600], play: [9000, CHOICES_MS] },
    ],
  },
  planning: {
    title: "AI Business Plan Builder",
    value: "Put artificial intelligence to work in your business.",
    evidence: "Portfolio: IdeaToPlan planning engine",
    intro: "A few answers become a researched, written business plan.",
    note: ILLUSTRATION,
    steps: [
      { title: "Answer a few questions", text: "Plain questions about the idea, the customer, the place and the budget.", view: [32, 102, 376, 340], wide: [32, 102, 376, 340] },
      { title: "Let the work happen", text: "Research, financials, drafting and a quality review, one after another.", view: [412, 102, 316, 340], wide: [412, 102, 316, 666] },
      { title: "Receive the plan", text: "The result is a finished document, not a chat window.", view: [732, 102, 516, 666], wide: [732, 102, 516, 666] },
    ],
  },
  n8n: {
    title: "Workflow Automation",
    value: "Eliminate repetitive work and streamline operations.",
    evidence: "Portfolio: n8n workflow automation",
    intro: "Repetitive work runs by itself, and a person still has the final say.",
    note: "Illustrative run, based on a real workflow.",
    steps: [
      { title: "One order starts it all", text: "Payment is checked, then research, figures and writing follow by themselves.", view: [0, 60, 860, 300], play: [0, 3242] },
      { title: "It checks its own work", text: "A claim without support goes back to be corrected before moving on.", view: [440, 232, 840, 300], play: [3242, 6703] },
      { title: "You approve, then it ships", text: "Nothing reaches a customer until a person says yes.", view: [880, 400, 380, 310], play: [6703, RUN_MS] },
    ],
  },
};

import type { AppId } from "@/components/coverflow/apps";
import { RUN_MS } from "@/components/automation/engine";

// Proposed wording for review (28 December 2026). The approved wording stays in
// carousel-optimized/capabilities.ts until Liz decides.
//
// Each title names what is on the screen. Each step points at one part of it.

/** x, y, width, height in the screen's 1280 x 800 units. */
export type View = [number, number, number, number];
export const WHOLE: View = [0, 0, 1280, 800];
export type Step = {
  title: string; text: string;
  /** What to bring closer. Phones always go closer; wide windows only where the drawing is small. */
  view: View; wide?: View;
  /** The part of the story to play, in ms. */
  play?: [number, number];
};
export type Offering = { title: string; value: string; evidence: string; intro: string; steps: Step[]; note: string };

const ILLUSTRATION = "Illustration. Recording to follow.";

export const OFFERINGS: Record<AppId, Offering> = {
  analytics: {
    title: "Marketing Dashboard",
    value: "I bring your social and website numbers together in one place.",
    evidence: "Example: QYLAT Analytics, built for my own channels",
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
    value: "I build tools that cut the time you spend on clips and captions.",
    evidence: "Example: my own video tools",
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
    evidence: "Example: Quit Your Life and Travel, for people planning a move abroad",
    intro: "Your visitors answer a few questions and leave knowing what to do next.",
    note: "Example answers and savings, with the site’s real scoring and formula. The matches come from a real quiz result.",
    steps: [
      { title: "Ask what matters", text: "Sixteen questions show which part of the move is holding them back.", view: WHOLE },
      { title: "Do the math for them", text: "Savings and monthly costs become a clear number of months, and small changes show right away.", view: WHOLE },
      { title: "End with a next step", text: "They get work that fits their skills, why it fits, and one thing to do first.", view: WHOLE },
    ],
  },
  planning: {
    title: "AI Business Plan Builder",
    value: "I put AI to work on the research and writing you do over and over.",
    evidence: "Example: IdeaToPlan’s business plan service",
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
    value: "I automate the repetitive work and leave the final say to you.",
    evidence: "Example: the workflow behind IdeaToPlan’s business plans",
    intro: "Repetitive work runs by itself, and a person still has the final say.",
    note: "Illustrative run, based on a real workflow.",
    steps: [
      { title: "One order starts it all", text: "Payment is checked, then research, figures and writing follow by themselves.", view: [0, 60, 860, 300], play: [0, 3242] },
      { title: "It checks its own work", text: "A claim without support goes back to be corrected before moving on.", view: [440, 232, 840, 300], play: [3242, 6703] },
      { title: "You approve, then it ships", text: "Nothing reaches a customer until a person says yes.", view: [880, 400, 380, 310], play: [6703, RUN_MS] },
    ],
  },
};

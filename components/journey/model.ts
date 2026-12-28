import { depth } from "@/components/automation/engine";
import { frame as runwayFrame } from "@/components/runway/model";

// One path a visitor can really take on quityourlifeandtravel.com, read in the
// QYLAT repository in December 2026: the last question of "What's Stopping You",
// the result, and the calculator that this result links to. Question, answers,
// wording, scoring rules and links are the site's own (lib/leapTest.ts); the
// sixteen answers are an example. The site does not carry answers over into the
// calculator, and booking happens on Cal.com, so neither is suggested here.

export const QUESTION = "What is your relationship with the idea right now?";
export const OPTIONS = ["I mostly enjoy thinking about it", "I feel stuck. I want it and something is in the way", "I am actively working toward it", "It is happening. I am handling the sequence"];
export const PICK = 2;

const DIMS = ["runway", "logistics", "untethering", "momentum"] as const;
type Dim = (typeof DIMS)[number];
/** Four answers per dimension, in the test's order. The last one is the pick on screen. */
const ANSWERS = [2, 0, 0, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 1, PICK];
export const SCORES = Object.fromEntries(DIMS.map((d, i) => [d, ANSWERS.slice(i * 4, i * 4 + 4).reduce((a, b) => a + b, 0)])) as Record<Dim, number>;
/** The site's rule: all high is ready, all low is a standing start, otherwise the lowest wins, ties in this order. */
function outcome(s: Record<Dim, number>) {
  if (DIMS.every((d) => s[d] >= 10)) return "ready";
  if (DIMS.every((d) => s[d] <= 4)) return "standing-start";
  return (["momentum", "untethering", "runway", "logistics"] as Dim[]).reduce((low, d) => (s[d] < s[low] ? d : low));
}
if (outcome(SCORES) !== "runway") throw new Error("The example answers no longer lead to the Runway Builder result");

export const RESULT = { heading: "You're a Runway Builder.", line: "Your bottleneck: money that survives the move.", primary: "Discover Your Idea", secondary: "Open the Leap Calculator" };
export const BARS = ([["untethering", "Untethering"], ["runway", "Runway"], ["logistics", "Logistics"], ["momentum", "Momentum"]] as [Dim, string][]).map(([id, label], i) => ({ id, label, score: SCORES[id], y: 212 + i * 54 }));
export const BAR = { x: 400, w: 580, h: 34 };
export const option = (i: number) => ({ x: 222, y: 298 + i * 88, w: 836, h: 72 });
export const BUTTON = { x: 626, y: 588, w: 420, h: 68 };

/* ───── The story ───── */
const PICKED = 1250, SCENE2 = 1950, PRESSED = 6000, SCENE3 = 6450;
export const JOURNEY_MS = SCENE3 + 3300;
export const JOURNEY_LINGER_MS = 5200;
/** The moment that says the most, for visitors who see it still. */
export const RESULT_AT = 5000;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const n = (v: number) => String(Math.round(v * 100) / 100);
type Attrs = Record<string, string>;

export function frame(t: number, bo: number): Record<string, Attrs> {
  const f: Record<string, Attrs> = runwayFrame(Math.max(0, (t - SCENE3 - 100) * 1.22), bo);
  const out = clamp(bo);
  // Pages change the way they do on the site: at once. What is not in view is not drawn.
  const page = t < SCENE2 ? 1 : t < SCENE3 ? 2 : 3, show = (on: boolean) => ({ display: on ? "inline" : "none" });
  f["j-one"] = show(page === 1);
  f["j-two"] = show(page === 2);
  f["j-three"] = show(page === 3);

  const o = option(PICK), up = ramp(t, PICKED, PICKED + 260) * out;
  f["j-pick"] = { opacity: n(ramp(t, PICKED, PICKED + 90)), transform: `translate(${n(9 * up)} ${n(8 * up)})` };
  f["j-pick-side"] = { d: up > 0.02 ? depth(o.x, o.y, o.w, o.h, 9 * up, 8 * up) : "M0 0" };

  BARS.forEach((b, i) => {
    const g = ramp(t, SCENE2 + 350 + i * 130, SCENE2 + 1050 + i * 130), w = Math.max(20, (BAR.w * b.score / 12) * g), dx = 10 * out * g, dy = 8 * out * g;
    f[`j-bar-${b.id}`] = { width: n(w), transform: `translate(${n(BAR.x + dx)} ${n(b.y + dy)})` };
    f[`j-side-${b.id}`] = { d: dx > 0.3 ? depth(BAR.x, b.y, w, BAR.h, dx, dy) : "M0 0" };
  });
  f["j-line"] = { opacity: n(ramp(t, SCENE2 + 1500, SCENE2 + 1800)) };
  f["j-next"] = { opacity: n(ramp(t, SCENE2 + 2000, SCENE2 + 2300)) };
  // The chosen button stands out, then is pressed flat.
  const b = BUTTON, lift = ramp(t, SCENE2 + 2700, SCENE2 + 3000) * (1 - ramp(t, PRESSED - 40, PRESSED + 110)) * out;
  f["j-button"] = { transform: `translate(${n(9 * lift)} ${n(8 * lift)})` };
  f["j-button-side"] = { d: lift > 0.02 ? depth(b.x, b.y, b.w, b.h, 9 * lift, 8 * lift) : "M0 0" };

  const first = ramp(t, 350, PICKED - 120), second = ramp(t, PRESSED - 1100, PRESSED - 200);
  const x = t < SCENE2 + 400 ? mix(1010, 700, first) : mix(1150, 1010, second), y = t < SCENE2 + 400 ? mix(650, 520, first) : mix(500, 634, second);
  const press = (at: number) => ramp(t, at - 90, at) * (1 - ramp(t, at, at + 160));
  f["j-cursor"] = {
    opacity: n(t < SCENE2 + 400 ? ramp(t, 200, 400) * (1 - ramp(t, SCENE2 - 150, SCENE2)) : ramp(t, PRESSED - 1200, PRESSED - 1000) * (1 - ramp(t, SCENE3 - 40, SCENE3 + 120))),
    transform: `translate(${n(x)} ${n(y)}) scale(${n(1 - 0.16 * (press(PICKED) + press(PRESSED)))})`,
  };
  return f;
}
export { box } from "@/components/automation/engine";

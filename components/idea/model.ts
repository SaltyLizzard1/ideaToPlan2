import { depth } from "@/components/automation/engine";
import { frame as runwayFrame } from "@/components/runway/model";

// Runway, a question, then one real match from Liz's own Discover Your Idea
// result (read from its public page on 26 December 2026, approved by her that
// day). The match, its category, the reason and the first step are quoted from
// it, shortened. The two skills are the ones the result names; her selected
// answers were not available and are not reconstructed. The calculator has no
// link to the assessment, so the question between them is only a transition.
// Income range, saturation and market-share figures are left out: unsourced.

export const ASK = "How will you earn abroad?";
export const WAYS = ["Work remotely", "Work for yourself"];
/** One of the assessment's own choices under "What matters most". */
export const VALUE = "Freedom & location independence";
export const SKILLS = ["AI & automation tools", "Technical support & IT"];
export const IDEA = { kind: "Freelance", title: ["AI Workflow Consultant", "for Small Businesses"] };
export const WHY = ["You can both design the workflow", "and troubleshoot when it breaks."];
export const STEP = "Pick 1 real workflow you can automate today.";

export const WAY = [{ x: 130, y: 300, w: 480, h: 150 }, { x: 670, y: 300, w: 480, h: 150 }];
export const SKILL = [{ x: 330, y: 260, w: 620, h: 110 }, { x: 330, y: 430, w: 620, h: 110 }];
export const CARD = { x: 110, y: 96, w: 1030, h: 266 };

const TWO = 2200, CHOSEN = 3300, THREE = 4400, FOUR = 6100, REASON = 7500, NEXT = 9100;
export const IDEA_MS = 9900;
export const IDEA_LINGER_MS = 6800;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ramp = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
/** Arrives a touch beyond its place, then settles. */
const settle = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)) - 1; return 1 + 2.1 * x ** 3 + 1.1 * x ** 2; };
const n = (v: number) => String(Math.round(v * 100) / 100);
type Attrs = Record<string, string>;
type Box = { x: number; y: number; w: number; h: number };

export function frame(t: number, bo: number): Record<string, Attrs> {
  // The runway opens with its nine months in place, so the change comes at once.
  const f: Record<string, Attrs> = runwayFrame(1150 + t * 1.35, bo), out = clamp(bo);
  const page = t < TWO ? 1 : t < THREE ? 2 : t < FOUR ? 3 : 4, show = (on: boolean) => ({ display: on ? "inline" : "none" });
  for (const p of [1, 2, 3, 4]) f[`i-${p}`] = show(page === p);
  const lift = (k: string, b: Box, u: number, by: number) => {
    const dx = by * u, dy = by * 0.79 * u;
    f[k] = { transform: `translate(${n(dx)} ${n(dy)})` };
    f[`${k}-side`] = { d: dx > 0.3 ? depth(b.x, b.y, b.w, b.h, dx, dy) : "M0 0" };
  };

  f["i-ask"] = { opacity: n(ramp(t, TWO, TWO + 220)) };
  f["i-ways"] = { opacity: n(ramp(t, TWO + 380, TWO + 620)) };
  f["i-value"] = { opacity: n(ramp(t, TWO + 380, TWO + 620)) };
  const chosen = ramp(t, CHOSEN, CHOSEN + 280);
  lift("i-way", WAY[1], chosen * out, 16);
  f["i-way-on"] = { opacity: n(chosen) };
  f["i-way-off"] = { opacity: n(1 - 0.5 * chosen) };

  // Two skills arrive, then close in on each other and become the idea.
  const meet = ramp(t, FOUR - 420, FOUR);
  SKILLS.forEach((_, i) => {
    const on = ramp(t, THREE + 60 + i * 330, THREE + 340 + i * 330);
    f[`i-skill-${i}-at`] = { opacity: n(on), transform: `translate(0 ${n((1 - on) * 26 + meet * (i ? -85 : 85))})` };
    lift(`i-skill-${i}`, SKILL[i], on * out, 14);
  });

  const grow = t < FOUR ? 0 : settle(t, FOUR, FOUR + 620), s = 0.62 + 0.38 * grow, cx = CARD.x + CARD.w / 2, cy = CARD.y + CARD.h / 2;
  // It starts where the skills met.
  f["i-card-at"] = { transform: `translate(${n(cx)} ${n(cy + (400 - cy) * (1 - ramp(t, FOUR, FOUR + 520)))}) scale(${n(s)}) translate(${n(-cx)} ${n(-cy)})` };
  lift("i-card", CARD, clamp(grow) * out, 30);
  f["i-shade"] = { opacity: n(0.2 * clamp(grow) * out) };
  for (const [k, at] of [["i-why", REASON], ["i-step", NEXT]] as const) f[k] = { opacity: n(ramp(t, at, at + 300)), transform: `translate(0 ${n(18 * (1 - ramp(t, at, at + 340)))})` };
  return f;
}
export { box } from "@/components/automation/engine";

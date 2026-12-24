import { box, depth } from "@/components/automation/engine";

// Five working parts of one site come out of the screen in turn, and each does
// the one thing it is for. The features are the live QYLAT site's; what they
// show while they work (answers, months, a booking) is an illustration.
//
// As in the n8n display, everything is a function of the time in the tour and
// of how far the display is out.

export type FeatureId = "quiz" | "calculator" | "log" | "story" | "work";
export const W = 370;
export const H = 214;
export const FEATURES: { id: FeatureId; x: number; y: number; title: string; role: string }[] = [
  { id: "quiz", x: 38, y: 216, title: "Quiz", role: "Interactive engagement" },
  { id: "calculator", x: 450, y: 216, title: "Calculator", role: "Custom tools" },
  { id: "log", x: 862, y: 216, title: "Leap Log", role: "Content management" },
  { id: "story", x: 450, y: 470, title: "My Story", role: "Brand storytelling" },
  { id: "work", x: 862, y: 470, title: "Work With Me", role: "Inquiries and bookings" },
];
/** The site's menu, in the order the features appear. */
export const MENU = [{ x: 452, w: 82 }, { x: 546, w: 132 }, { x: 690, w: 122 }, { x: 824, w: 118 }, { x: 954, w: 176 }];

const STEP = 760, RISE_MS = 520, ACT = 380;
export const TOUR_MS = STEP * 4 + ACT + 900 + 700;
const TOGETHER = STEP * 4 + ACT + 900;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const ramp = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const pop = (t: number, a: number) => { const x = clamp((t - a) / 260); return x === 0 ? 0 : 1 + 1.9 * (x - 1) ** 3 + 0.9 * (x - 1) ** 2; };
const n = (v: number) => String(Math.round(v * 100) / 100);
/** How far a card comes forward, leaning as the other displays do. */
const OUT = { x: 21, y: 16.6 };
export const TRACK = { x: 22, w: W - 44 };
export const POSTS = ["Thailand in 60 Days", "My DTV Visa", "Day 0: The Decision"];
export const ROW = 37;

type Attrs = Record<string, string>;
export function frame(t: number, bo: number): Record<string, Attrs> {
  const f: Record<string, Attrs> = {};
  const together = ramp(t, TOGETHER, TOGETHER + 220) * (1 - ramp(t, TOGETHER + 420, TOGETHER + 700));
  FEATURES.forEach(({ id, x, y }, i) => {
    const from = i * STEP, rise = ramp(t, from, from + RISE_MS);
    // Leaving, the last card out is the first to go back.
    const out = Math.min(rise, clamp(bo * 1.4 - (4 - i) * 0.08));
    const now = ramp(t, from, from + RISE_MS) * (1 - ramp(t, from + STEP + 100, from + STEP + 420));
    const reach = out * (0.78 + 0.32 * Math.max(now, together)), dx = OUT.x * reach, dy = OUT.y * reach;
    const shown = clamp(out * 5);
    f[`${id}-card`] = { opacity: n(shown) };
    f[`${id}-shade`] = { d: box(x + dx * 1.7, y + dy * 2.1, W, H), "fill-opacity": n(0.42 * shown) };
    f[`${id}-side`] = { d: depth(x, y, W, H, dx, dy) };
    f[`${id}-face`] = { transform: `translate(${n(x + dx)} ${n(y + dy)})` };
    f[`${id}-rim`] = { "stroke-opacity": n(Math.max(now, together)) };
    f[`${id}-menu`] = { opacity: n(Math.min(1, rise * 1.5) * clamp(bo * 3)) };
  });
  const act = (i: number) => i * STEP + ACT;

  // Quiz: an answer is chosen, the progress moves on.
  const q = act(0);
  f["quiz-pick"] = { "fill-opacity": n(ramp(t, q, q + 160)) };
  f["quiz-tick"] = { transform: `translate(146 0) scale(${n(pop(t, q + 60))})` };
  f["quiz-bar"] = { width: n(TRACK.w * (0.2 + 0.8 * ramp(t, q + 200, q + 800))) };
  // Calculator: the slider moves, the runway answers.
  const c = act(1), k = ramp(t, c, c + 760), at = TRACK.x + TRACK.w * (0.24 + 0.5 * k);
  f["calc-fill"] = { width: n(at - TRACK.x) };
  f["calc-knob"] = { cx: n(at) };
  f["calc-months"] = { text: `${6 + Math.round(6 * k)} months` };
  // Leap Log: a new entry takes its place at the top.
  const l = ramp(t, act(2), act(2) + 520);
  f["log-rows"] = { transform: `translate(0 ${n((l - 1) * ROW)})` };
  f["log-new"] = { opacity: n(l) };
  f["log-old"] = { opacity: n(1 - l) };
  // My Story: the site's own then-and-now slider.
  const s = TRACK.w * (0.88 - 0.7 * ramp(t, act(3), act(3) + 860));
  f["story-then"] = { width: n(s) };
  f["story-line"] = { transform: `translate(${n(TRACK.x + s)} 0)` };
  // Work With Me: the button is pressed, the booking is confirmed.
  const w = act(4), press = ramp(t, w + 80, w + 200) * (1 - ramp(t, w + 200, w + 340));
  f["work-button"] = { transform: `translate(${W / 2} 148) scale(${n(1 - 0.06 * press)})` };
  f["work-ask"] = { opacity: n(1 - ramp(t, w + 280, w + 380)) };
  f["work-done"] = { opacity: n(ramp(t, w + 340, w + 460)) };
  f["work-tick"] = { transform: `translate(-92 0) scale(${n(pop(t, w + 400))})` };
  return f;
}

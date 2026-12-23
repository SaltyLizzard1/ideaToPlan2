// One synthetic data sequence, shared by both motion studies. Not real figures.
//
// Eight snapshots of weekly audience for four platforms. Each value drifts up
// and down around its own level, out of step with its neighbours, and the last
// snapshot leads back into the first. Heights, the line of weekly totals and
// the printed total are all read from the same numbers at every instant.

export type Variant = "a" | "b" | "live";
export const STEPS = 8;
/** One unit of bar height stands for ten people. */
export const PEOPLE = 10;

const LEVEL = [[66, 52, 40, 29], [80, 60, 47, 33], [84, 67, 52, 40], [98, 76, 61, 47], [110, 87, 68, 54]];
const TURN = Math.PI * 2;
export const SNAPSHOTS: number[][][] = Array.from({ length: STEPS }, (_, k) =>
  LEVEL.map((week, w) => week.map((v, p) => {
    const at = k / STEPS + p * 0.29 + w * 0.17;
    return Math.round(v * (1 + 0.21 * Math.sin(TURN * at) + 0.07 * Math.sin(TURN * (2 * at + p * 0.4 + w * 0.23))));
  })));

const wrap = (k: number) => ((k % STEPS) + STEPS) % STEPS;
export const snapshot = (k: number, w: number, p: number) => SNAPSHOTS[wrap(k)][w][p];
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Passes through every snapshot without stopping (Catmull-Rom). */
function flowing(u: number, w: number, p: number): number {
  const i = Math.floor(u), t = u - i;
  const [a, b, c, d] = [-1, 0, 1, 2].map((n) => snapshot(i + n, w, p));
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
}

/* ───── Geometry in the screen's 1280 x 800 coordinates ───── */
export const BASE = 402;
/** Screen units per unit of data, so bars use the full height under the line. */
export const RISE = 1.2;
export const FULL = 140;
export const PITCH = 27;
export const weekX = (w: number) => 327 + w * 121;
export const weekMid = (w: number) => weekX(w) + 46.5;
export const totalY = (sum: number) => 222 - ((sum - 160) / 210) * 58;

export type Study = {
  name: string;
  barW: number;
  /** Depth while resting, and the extra depth at the middle of an update. */
  depth: number;
  swell: number;
  /** The whole dashboard is live: donut, shares and breakdown follow the bars. */
  whole?: boolean;
  /** Height of one bar and its extra depth (0 to 1), `ms` after the bars are out, starting from snapshot `from`. */
  at: (ms: number, from: number, w: number, p: number) => [number, number];
  /** The latest snapshot every bar has reached: what the printed numbers show. */
  landed?: (ms: number, from: number) => number;
  /** Where to come to rest: onward in the sequence, never back, unless a stride has barely begun. */
  restAt: (ms: number, from: number) => number;
};

/* A: every bar glides through the sequence without stopping, each a little behind the last. */
const A_STEP = 1150;
const aClock = (ms: number, lag: number) => {
  const t = Math.max(0, ms - lag);
  return (t < 900 ? (t * t) / 1800 : t - 450) / A_STEP; // eases into its pace
};
/* B: strides of three snapshots. A wave crosses the chart, then a short rest before the next. */
const B_BEAT = 1500;
const B_MOVE = 1050;
/** How far the last bar runs behind the first. */
const LAST_LAG = 4 * 105 + 3 * 55;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const BOTH: Record<"a" | "b", Study> = {
  a: {
    name: "Controlled live analytics", barW: 12, depth: 34, swell: 0,
    at: (ms, from, w, p) => [flowing(from + aClock(ms, w * 90 + ((p * 5 + w * 3) % 4) * 80), w, p), 0],
    restAt: (ms, from) => from + Math.ceil(aClock(ms, 300)),
  },
  b: {
    name: "Cinematic data visualization", barW: 12, depth: 30, swell: 14,
    at: (ms, from, w, p) => {
      const t = ms - w * 105 - p * 55;
      const beat = Math.max(0, Math.floor(t / B_BEAT));
      const x = clamp01((t - beat * B_BEAT) / B_MOVE);
      const h0 = snapshot(from + beat * 3, w, p), h1 = snapshot(from + beat * 3 + 3, w, p);
      return [h0 + (h1 - h0) * ease(x), Math.sin(Math.PI * ease(x)) ** 2];
    },
    restAt: (ms, from) => {
      const t = Math.max(0, ms - 290);
      const beat = Math.floor(t / B_BEAT);
      return from + 3 * (beat + (t - beat * B_BEAT > B_MOVE * 0.3 ? 1 : 0));
    },
  },
};

/** `live` is the chosen movement (B) with the rest of the dashboard following it. */
export const STUDIES: Record<Variant, Study> = { ...BOTH, live: {
  ...BOTH.b, name: "Live analytics", whole: true,
  landed: (ms, from) => from + 3 * Math.max(0, Math.floor((ms - LAST_LAG - B_MOVE) / B_BEAT) + 1),
} };

export const people = (units: number) => (Math.round(units) * PEOPLE).toLocaleString("en-US");
/** Smooth line through the five weekly totals. */
export function linePath(sums: number[]): string {
  let d = "";
  sums.forEach((s, w) => {
    const x = weekMid(w), y = totalY(s);
    if (!w) d = `M${x} ${y.toFixed(1)}`;
    else {
      const m = (weekMid(w - 1) + x) / 2;
      d += ` C${m} ${totalY(sums[w - 1]).toFixed(1)} ${m} ${y.toFixed(1)} ${x} ${y.toFixed(1)}`;
    }
  });
  return d;
}

/* ───── Values derived from the bars, so nothing can disagree ───── */

/** Each platform's part of Week 5, and the same as whole percentages that always add up to 100. */
export function shares(heights: number[]): { parts: number[]; percents: number[] } {
  const last = heights.slice(16, 20);
  const sum = last.reduce((a, b) => a + b, 0);
  const parts = last.map((v) => v / sum);
  const percents = parts.map((v) => Math.floor(v * 100));
  const order = [0, 1, 2, 3].sort((a, b) => (parts[b] * 100) % 1 - (parts[a] * 100) % 1);
  for (let i = 0, left = 100 - percents.reduce((a, b) => a + b, 0); i < left; i++) percents[order[i]] += 1;
  return { parts, percents };
}
/** Each platform over the five weeks. */
export const platformTotals = (heights: number[]) => [0, 1, 2, 3].map((p) => [0, 1, 2, 3, 4].reduce((a, w) => a + heights[w * 4 + p], 0));
export const heightsOf = (k: number) => [0, 1, 2, 3, 4].flatMap((w) => [0, 1, 2, 3].map((p) => snapshot(k, w, p)));

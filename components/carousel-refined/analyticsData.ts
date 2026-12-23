// Synthetic demonstration data for the Analytics display. Not real figures.
//
// Color means one thing here: the platform. The bars, the donut and the
// breakdown all use the same four, and anything that is not split by platform
// is a neutral blue.

export const PLATFORMS = [
  { name: "Instagram", color: "#35BFEA", share: 0.4 },
  { name: "Facebook", color: "#9FC6DA", share: 0.27 },
  { name: "YouTube", color: "#8881C2", share: 0.2 },
  { name: "Website", color: "#C3A76A", share: 0.13 },
] as const;
export const NEUTRAL = "#4C70A8";

/** Five weeks, four platforms. Each set is the same period after another small data refresh. */
export const SETS = [
  [[70, 52, 38, 26], [84, 60, 46, 30], [78, 66, 52, 38], [102, 74, 60, 44], [118, 86, 70, 52]],
  [[64, 57, 41, 31], [91, 57, 51, 27], [87, 73, 47, 43], [95, 83, 67, 49], [129, 93, 63, 60]],
  [[75, 50, 45, 27], [80, 67, 43, 36], [93, 63, 59, 35], [109, 77, 57, 53], [123, 99, 77, 55]],
];

/* Geometry, in the screen's 1280 x 800 coordinates. */
export const BASE = 402;
export const FULL = 140;
export const BAR_W = 15;
/** Kept below the gap between bars as seen from the resting camera angle, so raised neighbours never touch. */
export const DEPTH = 42;
export const barX = (week: number, platform: number) => 322 + week * 122 + platform * 26;
export const weekMid = (week: number) => barX(week, 0) + 46.5;

const totalY = (week: number[]) => 222 - ((week.reduce((a, b) => a + b, 0) - 180) / 175) * 52;
/** Weekly totals as a smooth line above the bars. */
export function totalPath(set: number): string {
  const p = SETS[set].map((w, i) => [weekMid(i), totalY(w)]);
  return p.slice(1).reduce((d, [x, y], i) => {
    const [x0, y0] = p[i];
    const m = (x0 + x) / 2;
    return `${d} C ${m.toFixed(1)} ${y0.toFixed(1)}, ${m.toFixed(1)} ${y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
  }, `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`);
}
export const lastTotal = (set: number): [number, number] => [weekMid(4), totalY(SETS[set][4])];

/** Mixes a color toward black (t < 0) or white (t > 0). */
export function tone(hex: string, t: number): string {
  const to = t < 0 ? 0 : 255;
  return `#${[1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (to - v) * Math.abs(t)).toString(16).padStart(2, "0"); }).join("")}`;
}
/** The approved screen filter, saturate(1.25) brightness(1.12), for elements drawn outside the screen. */
export function screenTone(hex: string): string {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const g = 0.213 * c[0] + 0.715 * c[1] + 0.072 * c[2];
  return `#${c.map((v) => Math.max(0, Math.min(255, Math.round((g + (v - g) * 1.25) * 1.12))).toString(16).padStart(2, "0")).join("")}`;
}

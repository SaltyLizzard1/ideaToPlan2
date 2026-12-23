import { PLATFORMS, screenTone, tone } from "@/components/carousel-refined/analyticsData";
import { BASE, PITCH, RISE, weekX } from "./sequence";

// Each bar is one drawing: a front, a side and a top, each in its own flat
// shade, so the corners stay sharp. (Separate faces in CSS 3D met in jagged
// seams, and from this angle their top could never be seen.) The foot stays on
// the axis and the front comes forward, down and to the right.

/** How far a front comes forward, in screen units. */
const OUT = { x: 9.5, y: 7.5 };
const BARS = [0, 1, 2, 3, 4].flatMap((w) => [0, 1, 2, 3].map((p) => ({ w, p, x: weekX(w) + p * PITCH })));
const n = (v: number) => v.toFixed(2);

/** The four shapes of one bar: shadow, side, top, front. */
function shapes(x: number, wide: number, height: number, out: number) {
  const dx = OUT.x * out, dy = OUT.y * out, top = BASE - height;
  const quad = (...p: number[]) => `M${n(p[0])} ${n(p[1])}L${n(p[2])} ${n(p[3])}L${n(p[4])} ${n(p[5])}L${n(p[6])} ${n(p[7])}Z`;
  const fx = x + dx, r = x + wide;
  return [
    quad(r, top + dy, r + dx + 4 * out, top + dy * 2, r + dx + 4 * out, BASE + dy, r, BASE),
    quad(x, top, fx, top + dy, fx, BASE + dy, x, BASE),
    quad(x, top, r, top, r + dx, top + dy, fx, top + dy),
    quad(fx, top + dy, r + dx, top + dy, r + dx, BASE + dy, fx, BASE + dy),
  ];
}

export function Bars({ h, wide, raised = false }: { h: number[]; wide: number; raised?: boolean }) {
  return (
    <g>
      {BARS.map(({ w, p, x }, i) => {
        const c = raised ? screenTone(PLATFORMS[p].color) : PLATFORMS[p].color;
        const d = shapes(x, wide, h[i] * RISE, 0);
        return (
          <g key={`${w}-${p}`} {...(raised ? { "data-bar": h[i] } : {})}>
            {raised && <><path d={d[0]} fill="#02060F" fillOpacity="0.45" /><path d={d[1]} fill={tone(c, -0.58)} /><path d={d[2]} fill={tone(c, 0.55)} /></>}
            <path d={d[3]} fill={c} />
          </g>
        );
      })}
    </g>
  );
}

/** Redraws the raised bars: heights, extra reach while moving, and how far the display is out (0 to 1). */
export function barPainter(root: HTMLElement, wide: number) {
  const bars = [...root.querySelectorAll<SVGGElement>("[data-bar]")];
  const drawn = bars.map(() => "");
  return (h: number[], swell: number[], bo: number) => bars.forEach((bar, i) => {
    const { w, p, x } = BARS[i];
    const t = Math.max(0, Math.min(1, bo * 1.5 - w * 0.105 - p * 0.02));
    const out = t * (1 + swell[i] * 0.22);
    const key = `${h[i].toFixed(2)}|${out.toFixed(3)}`;
    if (drawn[i] === key) return;
    drawn[i] = key;
    bar.dataset.bar = h[i].toFixed(3);
    shapes(x, wide, h[i] * RISE, out).forEach((d, k) => bar.children[k].setAttribute("d", d));
  });
}

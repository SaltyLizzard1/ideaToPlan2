import type { CSSProperties } from "react";
import d from "@/components/exhibit3d/exhibit3d.module.css";

// The approved media breakout with the approved stagger: footage rises first,
// then the timeline clips it becomes. Positions match MediaScreen (1280 x 800).

type V = CSSProperties & Record<`--${string}`, string | number>;
const X = (v: number) => `${(v / 1280) * 100}%`;
const Y = (v: number) => `${(v / 800) * 100}%`;
const VIOLET = ["#6C5CF0", "#4B3FC0"];
const BLUE = ["#2E7BFF", "#2459C4"];

const FOOTAGE = [[44, 74, VIOLET], [180, 74, BLUE], [44, 202, VIOLET], [180, 202, BLUE]] as const;
const TIMELINE = [[120, 220, VIOLET], [346, 180, BLUE], [532, 260, VIOLET], [798, 200, BLUE], [1004, 240, VIOLET]] as const;
// Lags are on a 0 to 2.2 scale: footage is fully out before the last timeline clips start.
const CLIPS = [
  ...FOOTAGE.map(([x, y, c], i) => ({ x, y, w: 124, h: 80, c, r: 8, depth: 30, lag: i * 0.1 })),
  ...TIMELINE.map(([x, w, c], i) => ({ x, y: 552, w, h: 44, c, r: 6, depth: 22, lag: 0.8 + i * 0.1 })),
];

export default function MediaBreakoutStaggered() {
  return (
    <div className={d.breakout} aria-hidden="true">
      <div className={d.boShadow} style={{ left: X(24), top: Y(24), width: X(300), height: Y(450) }} />
      <div className={d.boShadow} style={{ left: "0%", top: Y(500), width: "100%", height: Y(300) }} />
      {CLIPS.map((k) => {
        const [a, b] = k.c;
        const face = { background: `linear-gradient(90deg, ${a}, ${b})`, borderRadius: `calc(var(--u) * ${k.r}px)` };
        return (
          <div key={`${k.x}-${k.y}`} className={d.col} style={{ left: X(k.x), top: Y(k.y), width: X(k.w), height: Y(k.h), "--dz": `calc(var(--u) * ${k.depth}px)`, "--bk": `clamp(0, calc(var(--bo) * 2.2 - ${k.lag.toFixed(2)}), 1)` } as V}>
            <span className={d.colBase} style={face} />
            <span className={d.colLeft} style={{ background: `linear-gradient(90deg, ${a}88, ${a}cc)` }} />
            <span className={d.colTop} style={{ background: `linear-gradient(180deg, ${a}aa, ${a}ee)` }} />
            <span className={d.colCap} style={{ ...face, boxShadow: `0 0 8px 1px ${a}66` }} />
          </div>
        );
      })}
      <div className={d.boLabel} style={{ transform: "translateZ(1px)" }}><span>Temporary illustration</span></div>
    </div>
  );
}

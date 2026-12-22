import type { CSSProperties } from "react";
import d from "./exhibit3d.module.css";

// IdeaToPlan planning breakout: document pages emerge from the right panel
// and assemble into a finished deliverable. Shows the transformation from
// intake through processing to a completed business plan.
// All positions match the PlanningScreen SVG (1280x800 viewBox).

type V = CSSProperties & Record<`--${string}`, string | number>;

const X = (v: number) => `${(v / 1280) * 100}%`;
const Y = (v: number) => `${(v / 800) * 100}%`;
const W = (v: number) => `${(v / 1280) * 100}%`;
const H = (v: number) => `${(v / 800) * 100}%`;

// Document pages from the right panel (the finished plan area: x=740, y=110, w=500, h=650)
// Three document sections that emerge sequentially
const PAGES = [
  { id: "title", x: 770, y: 136, w: 440, h: 90, depth: 50, delay: 0, c: "#F4F5F7" },
  { id: "section1", x: 770, y: 236, w: 440, h: 150, depth: 40, delay: 0.15, c: "#3CC8F5" },
  { id: "section2", x: 770, y: 396, w: 440, h: 150, depth: 30, delay: 0.30, c: "#3CC8F5" },
  { id: "section3", x: 770, y: 556, w: 440, h: 170, depth: 20, delay: 0.42, c: "#D4AF58" },
];

export default function PlanningBreakout() {
  return (
    <div className={d.breakout} aria-hidden="true">
      {/* Dim the document panel */}
      <div className={d.boShadow} style={{ left: X(740), top: Y(110), width: W(500), height: H(650) }} />

      {/* Document pages emerge at staggered depths, assembling the plan */}
      {PAGES.map((p) => {
        const style: V = {
          left: X(p.x),
          top: Y(p.y),
          width: W(p.w),
          height: H(p.h),
          "--dz": `calc(var(--u) * ${p.depth}px)`,
          "--bk": `clamp(0, calc(var(--bo) * 1.5 - ${p.delay.toFixed(3)}), 1)`,
        };
        return (
          <div key={p.id} className={d.col} style={style}>
            <span className={d.colBase} style={{ background: "rgba(244, 245, 247, 0.06)", borderRadius: "calc(var(--u) * 6px)" }} />
            <span className={d.colLeft} style={{ background: `linear-gradient(90deg, ${p.c}22, ${p.c}44)` }} />
            <span className={d.colRight} style={{ background: `linear-gradient(90deg, ${p.c}18, ${p.c}33)` }} />
            <span className={d.colTop} style={{ background: `linear-gradient(180deg, ${p.c}33, ${p.c}66)` }} />
            <span className={d.colCap} style={{
              background: "rgba(244, 245, 247, 0.06)",
              borderRadius: "calc(var(--u) * 6px)",
              boxShadow: `0 0 8px 1px ${p.c}44`,
            }} />
          </div>
        );
      })}

      <div className={d.boLabel}><span>Temporary illustration</span></div>
    </div>
  );
}

import type { CSSProperties } from "react";
import d from "./exhibit3d.module.css";

// n8n workflow breakout: selected nodes emerge from the display surface.
// Connection pulses travel along edges sequentially to demonstrate execution.
// All positions match the N8nScreen SVG (1280x800 viewBox).

type V = CSSProperties & Record<`--${string}`, string | number>;

const X = (v: number) => `${(v / 1280) * 100}%`;
const Y = (v: number) => `${(v / 800) * 100}%`;
const W = (v: number) => `${(v / 1280) * 100}%`;
const H = (v: number) => `${(v / 800) * 100}%`;

// Node positions from N8nScreen: { x, y, w=170, h=74 }
const NODES = [
  { id: "hook", x: 70, y: 330, w: 170, h: 74, c: "#8B7CFF", delay: 0 },
  { id: "pay", x: 290, y: 330, w: 170, h: 74, c: "#2F6BFF", delay: 0.12 },
  { id: "research", x: 510, y: 200, w: 170, h: 74, c: "#3CC8F5", delay: 0.24 },
  { id: "draft", x: 510, y: 460, w: 170, h: 74, c: "#D4AF58", delay: 0.28 },
  { id: "review", x: 730, y: 330, w: 170, h: 74, c: "#5FBF8F", delay: 0.36 },
  { id: "pdf", x: 950, y: 230, w: 170, h: 74, c: "#6FE3F5", delay: 0.44 },
  { id: "mail", x: 950, y: 430, w: 170, h: 74, c: "#D4AF58", delay: 0.52 },
];

// Edge paths between nodes (matching the SVG's bezier curves)
const EDGES = [
  { from: "hook", to: "pay", delay: 0.06 },
  { from: "pay", to: "research", delay: 0.18 },
  { from: "pay", to: "draft", delay: 0.20 },
  { from: "research", to: "review", delay: 0.30 },
  { from: "draft", to: "review", delay: 0.32 },
  { from: "review", to: "pdf", delay: 0.40 },
  { from: "review", to: "mail", delay: 0.48 },
];

function edgePath(fromId: string, toId: string): string {
  const a = NODES.find((n) => n.id === fromId)!;
  const b = NODES.find((n) => n.id === toId)!;
  const x1 = a.x + a.w;
  const y1 = a.y + a.h / 2;
  const x2 = b.x;
  const y2 = b.y + b.h / 2;
  const mx = (x1 + x2) / 2;
  return `M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

export default function N8nBreakout() {
  return (
    <div className={d.breakout} aria-hidden="true">
      {/* Dim the workflow canvas */}
      <div className={d.boShadow} style={{ left: "0%", top: "8%", width: "100%", height: "68%" }} />

      {/* Nodes extrude from their exact SVG positions */}
      {NODES.map((n, k) => {
        const depth = 35;
        const style: V = {
          left: X(n.x),
          top: Y(n.y),
          width: W(n.w),
          height: H(n.h),
          "--dz": `calc(var(--u) * ${depth}px)`,
          "--bk": `clamp(0, calc(var(--bo) * 1.5 - ${n.delay.toFixed(3)}), 1)`,
          "--node-c": n.c,
        };
        return (
          <div key={n.id} className={d.col} style={style}>
            <span className={d.colBase} style={{ background: "#0E1D35", borderRadius: "calc(var(--u) * 12px)", border: `2px solid ${n.c}` }} />
            <span className={d.colLeft} style={{ background: `linear-gradient(90deg, ${n.c}44, ${n.c}88)` }} />
            <span className={d.colRight} style={{ background: `linear-gradient(90deg, ${n.c}33, ${n.c}66)` }} />
            <span className={d.colTop} style={{ background: `linear-gradient(180deg, ${n.c}55, ${n.c}aa)` }} />
            <span className={d.colCap} style={{ background: "#0E1D35", borderRadius: "calc(var(--u) * 12px)", border: `2px solid ${n.c}`, boxShadow: `0 0 12px 2px ${n.c}66` }} />
          </div>
        );
      })}

      {/* Edge pulse lines: travel along connections sequentially */}
      <div className={d.edgeLayer}>
        <svg viewBox="0 0 1280 800" className={d.edgeSvg}>
          {EDGES.map((e) => {
            const path = edgePath(e.from, e.to);
            return (
              <g key={`${e.from}-${e.to}`}>
                <path d={path} fill="none" stroke="#5FBF8F" strokeWidth="2.5" strokeLinecap="round"
                  className={d.edgePulse}
                  pathLength={1}
                  style={{ "--edge-delay": e.delay, strokeDasharray: "0.15 0.85", strokeDashoffset: 0 } as V}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className={d.boLabel}><span>Temporary illustration</span></div>
    </div>
  );
}

import type { CSSProperties } from "react";
import d from "./exhibit3d.module.css";

// Media production breakout: selected footage clips emerge from the timeline
// and editing bin, demonstrating progression from footage selection to
// assembled video. Positions match MediaScreen SVG (1280x800 viewBox).

type V = CSSProperties & Record<`--${string}`, string | number>;

const X = (v: number) => `${(v / 1280) * 100}%`;
const Y = (v: number) => `${(v / 800) * 100}%`;
const W = (v: number) => `${(v / 1280) * 100}%`;
const H = (v: number) => `${(v / 800) * 100}%`;

// Footage bin clips (top-left panel): 124x80 clips at known positions
const BIN_CLIPS = [
  { id: "clip0", x: 44, y: 74, w: 124, h: 80, delay: 0, c: "#6C5CF0" },
  { id: "clip1", x: 180, y: 74, w: 124, h: 80, delay: 0.08, c: "#2E7BFF" },
  { id: "clip2", x: 44, y: 202, w: 124, h: 80, delay: 0.16, c: "#6C5CF0" },
  { id: "clip3", x: 180, y: 202, w: 124, h: 80, delay: 0.22, c: "#2E7BFF" },
];

// Timeline clips (bottom section: y=552, various widths)
const TIMELINE_CLIPS = [
  { id: "t0", x: 120, y: 552, w: 220, h: 44, delay: 0.10, c: "#6C5CF0" },
  { id: "t1", x: 346, y: 552, w: 180, h: 44, delay: 0.20, c: "#2E7BFF" },
  { id: "t2", x: 532, y: 552, w: 260, h: 44, delay: 0.30, c: "#6C5CF0" },
  { id: "t3", x: 798, y: 552, w: 200, h: 44, delay: 0.38, c: "#2E7BFF" },
  { id: "t4", x: 1004, y: 552, w: 240, h: 44, delay: 0.44, c: "#6C5CF0" },
];

const ALL = [...BIN_CLIPS, ...TIMELINE_CLIPS];

export default function MediaBreakout() {
  return (
    <div className={d.breakout} aria-hidden="true">
      {/* Dim the footage bin and timeline */}
      <div className={d.boShadow} style={{ left: X(24), top: Y(24), width: W(300), height: H(450) }} />
      <div className={d.boShadow} style={{ left: "0%", top: Y(500), width: "100%", height: H(300) }} />

      {/* Clips extrude from their exact positions */}
      {ALL.map((clip) => {
        const depth = clip.y < 500 ? 30 : 22;
        const style: V = {
          left: X(clip.x),
          top: Y(clip.y),
          width: W(clip.w),
          height: H(clip.h),
          "--dz": `calc(var(--u) * ${depth}px)`,
          "--bk": `clamp(0, calc(var(--bo) * 1.5 - ${clip.delay.toFixed(3)}), 1)`,
        };
        const r = clip.y < 500 ? "calc(var(--u) * 8px)" : "calc(var(--u) * 6px)";
        return (
          <div key={clip.id} className={d.col} style={style}>
            <span className={d.colBase} style={{ background: clip.c, borderRadius: r }} />
            <span className={d.colLeft} style={{ background: `linear-gradient(90deg, ${clip.c}88, ${clip.c}cc)` }} />
            <span className={d.colRight} style={{ background: `linear-gradient(90deg, ${clip.c}66, ${clip.c}aa)` }} />
            <span className={d.colTop} style={{ background: `linear-gradient(180deg, ${clip.c}aa, ${clip.c}ee)` }} />
            <span className={d.colCap} style={{ background: clip.c, borderRadius: r, boxShadow: `0 0 8px 1px ${clip.c}66` }} />
          </div>
        );
      })}

      <div className={d.boLabel}><span>Temporary illustration</span></div>
    </div>
  );
}

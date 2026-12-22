import type { CSSProperties } from "react";
import d from "./exhibit3d.module.css";

// QYLAT website breakout: photography and content layers separate in depth.
// The hero area, quiz card, and post cards emerge at different depths while
// preserving the visual integrity of the website layout.
// Positions match QylatSiteScreen SVG (1280x800 viewBox).

type V = CSSProperties & Record<`--${string}`, string | number>;

const X = (v: number) => `${(v / 1280) * 100}%`;
const Y = (v: number) => `${(v / 800) * 100}%`;
const W = (v: number) => `${(v / 1280) * 100}%`;
const H = (v: number) => `${(v / 800) * 100}%`;

// Content layers from QylatSiteScreen
const LAYERS = [
  // Hero photography area (the warm gradient)
  { id: "hero", x: 0, y: 70, w: 1280, h: 420, depth: 15, delay: 0, c: "#C98A6A", r: 0 },
  // Quiz card (overlapping the hero)
  { id: "quiz", x: 760, y: 250, w: 440, h: 320, depth: 40, delay: 0.15, c: "#FFFFFF", r: 18 },
  // Post cards (bottom row)
  { id: "post0", x: 60, y: 600, w: 280, h: 170, depth: 25, delay: 0.25, c: "#FFFFFF", r: 14 },
  { id: "post1", x: 360, y: 600, w: 280, h: 170, depth: 25, delay: 0.32, c: "#FFFFFF", r: 14 },
  { id: "post2", x: 660, y: 600, w: 280, h: 170, depth: 25, delay: 0.38, c: "#FFFFFF", r: 14 },
  { id: "post3", x: 960, y: 600, w: 280, h: 170, depth: 25, delay: 0.44, c: "#FFFFFF", r: 14 },
];

export default function QylatBreakout() {
  return (
    <div className={d.breakout} aria-hidden="true">
      {/* Dim the main content area */}
      <div className={d.boShadow} style={{ left: "0%", top: Y(70), width: "100%", height: H(730) }} />

      {/* Content layers separate in depth */}
      {LAYERS.map((layer) => {
        const style: V = {
          left: X(layer.x),
          top: Y(layer.y),
          width: W(layer.w),
          height: H(layer.h),
          "--dz": `calc(var(--u) * ${layer.depth}px)`,
          "--bk": `clamp(0, calc(var(--bo) * 1.5 - ${layer.delay.toFixed(3)}), 1)`,
        };
        const radius = layer.r > 0 ? `calc(var(--u) * ${layer.r}px)` : "0";
        const isWhite = layer.c === "#FFFFFF";
        const baseBg = isWhite ? "rgba(255, 255, 255, 0.08)" : `${layer.c}33`;
        const sideBg = isWhite ? "rgba(255, 255, 255, 0.06)" : `${layer.c}22`;
        const topBg = isWhite ? "rgba(255, 255, 255, 0.12)" : `${layer.c}44`;
        return (
          <div key={layer.id} className={d.col} style={style}>
            <span className={d.colBase} style={{ background: baseBg, borderRadius: radius }} />
            <span className={d.colLeft} style={{ background: `linear-gradient(90deg, ${sideBg}, ${topBg})` }} />
            <span className={d.colRight} style={{ background: `linear-gradient(90deg, ${sideBg}, ${sideBg})` }} />
            <span className={d.colTop} style={{ background: `linear-gradient(180deg, ${topBg}, ${baseBg})` }} />
            <span className={d.colCap} style={{
              background: baseBg,
              borderRadius: radius,
              boxShadow: isWhite ? "0 0 8px 1px rgba(255,255,255,0.1)" : `0 0 8px 1px ${layer.c}33`,
            }} />
          </div>
        );
      })}

      <div className={d.boLabel}><span>Temporary illustration</span></div>
    </div>
  );
}

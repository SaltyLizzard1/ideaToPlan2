import type { CSSProperties } from "react";
import d from "./exhibit3d.module.css";
import {
  ANALYTICS_BAR_BASE,
  ANALYTICS_BAR_COUNT,
  ANALYTICS_LINE_D,
  analyticsBar,
} from "@/components/coverflow/AppScreens";

// The QYLAT Analytics breakout: the overview chart's bars extrude
// perpendicular to the screen surface while the display is in the foreground.
// Every bar has a base face flush with the screen (z=0) and a cap that pushes
// out toward the viewer, connected by side faces. This anchors each bar to its
// exact original chart position so they appear to grow FROM the screen, not
// float above it.
//
// Driven by two CSS variables set on an ancestor every frame:
//   --bo  breakout amount, 0 (flat) to 1 (fully extruded)
//   --u   pixels per screen unit (screen width / 1280)

type V = CSSProperties & Record<`--${string}`, string | number>;

const X = (v: number) => `${(v / 1280) * 100}%`;
const Y = (v: number) => `${(v / 800) * 100}%`;

/** Every other bar becomes an extruded column. */
const COLUMNS = Array.from({ length: ANALYTICS_BAR_COUNT }, (_, i) => i).filter(
  (i) => i % 2 === 0
);

export default function AnalyticsBreakout() {
  return (
    <div className={d.breakout} aria-hidden="true">
      {/* Dim overlay on the chart panel behind the extruded bars. */}
      <div
        className={d.boShadow}
        style={{
          left: X(284),
          top: Y(110),
          width: X(640),
          height: Y(330),
        }}
      />

      {/* Bars extrude straight out of the screen (translateZ only).
          Base face at z=0, cap face at z=dz, side faces connecting them.
          Staggered wave from left to right. */}
      {COLUMNS.map((i, k) => {
        const b = analyticsBar(i);
        const depth = (25 + b.h * 1.0).toFixed(1);
        const style: V = {
          left: X(b.x),
          top: Y(ANALYTICS_BAR_BASE - b.h),
          width: X(b.w),
          height: Y(b.h),
          "--dz": `calc(var(--u) * ${depth}px)`,
          "--bk": `clamp(0, calc(var(--bo) * 1.45 - ${((k / COLUMNS.length) * 0.45).toFixed(3)}), 1)`,
        };
        return (
          <div key={i} className={d.col} style={style}>
            <span className={d.colBase} />
            <span className={d.colLeft} />
            <span className={d.colRight} />
            <span className={d.colTop} />
            <span className={d.colCap} />
          </div>
        );
      })}

      {/* Illuminated pulse travelling along the stationary line graph.
          The line stays at its original chart position (z=0). */}
      <div className={d.pulseLayer}>
        <svg viewBox="0 0 1280 800" className={d.pulseSvg}>
          <defs>
            <linearGradient id="boLinePulse" gradientUnits="userSpaceOnUse" x1="304" y1="380" x2="904" y2="150">
              <stop offset="0" stopColor="#3CC8F5" stopOpacity="0" />
              <stop offset="0.35" stopColor="#7FE0FF" stopOpacity="0" />
              <stop offset="0.45" stopColor="#E9FBFF" stopOpacity="0.95" />
              <stop offset="0.55" stopColor="#7FE0FF" stopOpacity="0.9" />
              <stop offset="0.65" stopColor="#3CC8F5" stopOpacity="0" />
              <stop offset="1" stopColor="#3CC8F5" stopOpacity="0" />
            </linearGradient>
            <mask id="boLineMask">
              <path
                d={ANALYTICS_LINE_D}
                fill="none"
                stroke="white"
                strokeWidth="12"
                strokeLinecap="round"
              />
            </mask>
          </defs>
          {/* Soft glow along the entire line */}
          <path
            d={ANALYTICS_LINE_D}
            fill="none"
            stroke="#3CC8F5"
            strokeOpacity="0.3"
            strokeWidth="8"
            strokeLinecap="round"
            className={d.pulseBase}
          />
          {/* Travelling pulse: a gradient rectangle masked to the line path */}
          <rect
            x="0"
            y="0"
            width="1280"
            height="800"
            fill="url(#boLinePulse)"
            mask="url(#boLineMask)"
            className={d.pulseTravel}
          />
          <text
            x="904"
            y="118"
            textAnchor="end"
            fontFamily="Outfit Variable, Inter, system-ui, sans-serif"
            fontSize="17"
            fill="#E8D3A3"
            fillOpacity="0.9"
          >
            Synthetic demonstration data
          </text>
        </svg>
      </div>
    </div>
  );
}

import type { CSSProperties } from "react";
import d from "./exhibit3d.module.css";
import {
  ANALYTICS_BAR_BASE,
  ANALYTICS_BAR_COUNT,
  analyticsBar,
} from "@/components/coverflow/AppScreens";

// The QYLAT Analytics breakout: the overview chart's bars extrude
// perpendicular to the screen surface while the display is in the foreground.
// Every bar has a base face flush with the screen (z=0) and a cap that pushes
// out toward the viewer, connected by side faces.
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

      {/* "Synthetic demonstration data" label */}
      <div className={d.boLabel}>
        <span>Synthetic demonstration data</span>
      </div>
    </div>
  );
}

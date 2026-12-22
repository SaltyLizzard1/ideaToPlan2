import type { CSSProperties } from "react";
import d from "./exhibit3d.module.css";
import {
  ANALYTICS_BAR_BASE,
  ANALYTICS_BAR_COUNT,
  ANALYTICS_LINE_D,
  ANALYTICS_LINE_POINTS,
  analyticsBar,
} from "@/components/coverflow/AppScreens";

// The QYLAT Analytics breakout: the overview chart's own bars and line lift out
// of the screen into the space in front of it. Built from CSS 3D faces that sit
// in the display's coordinate system, so their depth is real: as the display
// turns, the columns show their sides and the lifted line shifts against the
// screen behind it.
//
// Driven entirely by two CSS variables set on an ancestor every frame:
//   --bo  breakout amount, 0 (flat in the screen) to 1 (fully lifted)
//   --u   pixels per screen unit (screen width / 1280)
// The values are the placeholder's synthetic demonstration data, labelled as such.

type V = CSSProperties & Record<`--${string}`, string | number>;

const X = (v: number) => `${(v / 1280) * 100}%`;
const Y = (v: number) => `${(v / 800) * 100}%`;

/** Every other bar of the overview chart becomes a column. */
const COLUMNS = Array.from({ length: ANALYTICS_BAR_COUNT }, (_, i) => i).filter((i) => i % 2 === 0);

export default function AnalyticsBreakout() {
  return (
    <div className={d.breakout} aria-hidden="true">
      {/* The chart panel dims as its data leaves it. */}
      <div className={d.boShadow} style={{ left: X(284), top: Y(110), width: X(640), height: Y(330) }} />

      {/* Columns: each grows toward the viewer, in a wave from left to right. */}
      {COLUMNS.map((i, k) => {
        const b = analyticsBar(i);
        const depth = (40 + b.h * 1.5).toFixed(1);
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
            <span className={d.colLeft} />
            <span className={d.colRight} />
            <span className={d.colTop} />
            <span className={d.colCap} />
          </div>
        );
      })}

      {/* Light filaments from each point on the screen to the same point on the lifted line. */}
      {ANALYTICS_LINE_POINTS.map(([x, y]) => (
        <div key={`f${x}`} className={d.filamentAt} style={{ left: X(x), top: Y(y) }}>
          <span className={d.filament} />
          <span className={d.anchor} />
        </div>
      ))}

      {/* The line itself, lifted on its own plane. */}
      <div className={d.linePlane}>
        <svg viewBox="0 0 1280 800" className={d.lineSvg}>
          <path d={ANALYTICS_LINE_D} fill="none" stroke="#3CC8F5" strokeOpacity="0.18" strokeWidth="22" strokeLinecap="round" />
          <path d={ANALYTICS_LINE_D} fill="none" stroke="#7FE0FF" strokeOpacity="0.45" strokeWidth="9" strokeLinecap="round" />
          <path d={ANALYTICS_LINE_D} fill="none" stroke="#E9FBFF" strokeWidth="3.2" strokeLinecap="round" />
          {ANALYTICS_LINE_POINTS.map(([x, y]) => (
            <g key={`n${x}`}>
              <circle cx={x} cy={y} r="16" fill="#3CC8F5" opacity="0.25" />
              <circle cx={x} cy={y} r="6.5" fill="#E9FBFF" />
            </g>
          ))}
          <text x="904" y="118" textAnchor="end" fontFamily="Outfit Variable, Inter, system-ui, sans-serif" fontSize="17" fill="#E8D3A3" fillOpacity="0.9">
            Synthetic demonstration data
          </text>
        </svg>
      </div>
    </div>
  );
}

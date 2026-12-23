import type { CSSProperties, ReactNode } from "react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import r from "./refined.module.css";

type V = CSSProperties & Record<`--${string}`, string | number>;

export const LABEL_FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";

/**
 * A piece of the interface lifted straight off the screen from its own place.
 * It carries its content with it, so labels stay readable while it is raised.
 * `lag` and `gain` set its turn in the sequence: progress = breakout x gain - lag.
 */
export default function Raised({ x, y, w, h, depth, lag, gain = 1.5, radius, face, side, top, shadow = false, children }: {
  x: number; y: number; w: number; h: number; depth: number; lag: number; gain?: number; radius: number; face: string; side: string; top: string; shadow?: boolean; children: ReactNode;
}) {
  const round = `calc(var(--u) * ${radius}px)`;
  return (
    <div className={d.col} style={{ left: `${x / 12.8}%`, top: `${y / 8}%`, width: `${w / 12.8}%`, height: `${h / 8}%`, "--dz": `calc(var(--u) * ${depth}px)`, "--bk": `clamp(0, calc(var(--bo) * ${gain} - ${lag}), 1)` } as V}>
      {shadow && <span className={r.shadow} style={{ borderRadius: round }} />}
      <span className={d.colLeft} style={{ background: side, top: round, height: `calc(100% - 2 * ${round})` }} />
      <span className={d.colTop} style={{ background: top, left: round, width: `calc(100% - 2 * ${round})` }} />
      <span className={r.panel} style={{ background: face, borderRadius: round }}>
        <svg viewBox={`0 0 ${w} ${h}`}>{children}</svg>
      </span>
    </div>
  );
}

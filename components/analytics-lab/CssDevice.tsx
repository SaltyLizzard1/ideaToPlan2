"use client";

import { useEffect, useImperativeHandle, useRef, type CSSProperties, type Ref } from "react";
import s from "@/components/exhibit/exhibit.module.css";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import l from "./lab.module.css";
import AnalyticsBreakout from "@/components/exhibit3d/AnalyticsBreakout";
import { AnalyticsScreen } from "@/components/coverflow/AppScreens";
import { cssTransform, poseOf, type Draw, type Geo } from "./timeline";

export const GLOW = "rgba(60, 200, 245, 0.6)";
export type Props = { geo: Geo | null; ref: Ref<Draw> };

export function WindowChrome() {
  return (
    <div className={s.bar}>
      <span className={s.lights3} aria-hidden="true"><i /><i /><i /></span>
      <span className={s.address}>analytics / overview</span>
      <span className={s.tag}>Placeholder</span>
    </div>
  );
}
export const Note = () => <span className={s.note}>Temporary illustration · recording pending</span>;

export const breakoutBox = (geo: Geo) =>
  ({ position: "absolute", left: geo.screen.x, top: geo.screen.y, width: geo.screen.w, height: geo.screen.h, transformStyle: "preserve-3d", "--u": geo.u }) as CSSProperties;

/**
 * The same display with the avoidable work removed:
 * the back panel is not rendered (it can never face the viewer), the second
 * nested reflection is gone, the drawing on the screen is still, and each
 * animated value is written only to the element that uses it.
 */
export function OptimizedCssDevice({ geo, still = false, ref }: Props & { still?: boolean }) {
  const slide = useRef<HTMLDivElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLSpanElement>(null);
  const right = useRef<HTMLSpanElement>(null);
  const last = useRef({ bo: -1, ry: -99, op: -1 });
  useImperativeHandle(ref, () => (f, g) => {
    const p = poseOf(g, f);
    const el = slide.current;
    if (!el) return;
    el.style.transform = cssTransform(p);
    const was = last.current;
    if (p.op !== was.op) {
      el.style.opacity = String(p.op);
      el.style.visibility = p.op <= 0 ? "hidden" : "visible";
      was.op = p.op;
    }
    if (f.bo !== was.bo && out.current) {
      out.current.style.setProperty("--bo", f.bo.toFixed(4));
      if (was.bo < 0 || (f.bo === 0) !== (was.bo === 0)) out.current.dataset.flat = f.bo === 0 ? "true" : "false";
      was.bo = f.bo;
    }
    if (Math.abs(p.ry - was.ry) > 0.05) {
      left.current?.style.setProperty("--ry", p.ry.toFixed(2));
      right.current?.style.setProperty("--ry", p.ry.toFixed(2));
      was.ry = p.ry;
    }
  }, []);
  // The breakout only exists once measured, so its first value is written on the next frame.
  useEffect(() => { last.current.bo = -1; }, [geo]);
  return (
    <div ref={slide} className={`${s.slide} ${l.optimized}`} style={{ "--glow": GLOW, ...(geo ? { transform: cssTransform(poseOf(geo, { o: 0, bo: 0, yaw: 0, pitch: 0 })) } : {}) } as CSSProperties}>
      <div className={d.device}>
        <div className={d.lid}>
          <div className={d.housing}>
            <div className={d.bezel}>
              <span className={d.camera} />
              <div className={`${s.window} ${d.screenWindow}`}>
                <WindowChrome />
                <div className={s.screen} data-lab-screen><AnalyticsScreen /><Note /></div>
                <span className={s.sheen} />
                <span className={s.edge} />
                <span className={s.rim} />
              </div>
            </div>
          </div>
          {geo && !still && <div ref={out} style={breakoutBox(geo)} data-flat="true"><AnalyticsBreakout /></div>}
        </div>
        <span ref={left} className={`${d.face} ${d.faceLeft}`} />
        <span ref={right} className={`${d.face} ${d.faceRight}`} />
        <span className={`${d.face} ${d.faceTop}`} />
        <span className={`${d.face} ${d.faceBottom}`} />
      </div>
      <span className={s.halo} />
    </div>
  );
}

"use client";

import { useImperativeHandle, type CSSProperties } from "react";
import { motion, useMotionValue, useTransform } from "motion/react";
import s from "@/components/exhibit/exhibit.module.css";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import AnalyticsBreakout from "@/components/exhibit3d/AnalyticsBreakout";
import { StairMark } from "@/components/exhibit/ExhibitLogo";
import { AnalyticsScreen } from "@/components/coverflow/AppScreens";
import { breakoutBox, GLOW, Note, WindowChrome, type Props } from "./CssDevice";
import { clamp, cssTransform, poseOf } from "./timeline";

const litOf = (o: number) => 0.22 + 0.78 * clamp(1 - Math.abs(o) * 1.15);

/** The approved CSS display, element for element (one slide of Exhibit3D, same styles, same drive). */
export default function CurrentCssDevice({ geo, ref }: Props) {
  const transform = useMotionValue("none");
  const opacity = useMotionValue(1);
  const o = useMotionValue(0);
  const ry = useMotionValue(13);
  const bo = useMotionValue(0);
  const lit = useTransform(o, litOf);
  const shade = useTransform(o, (v) => clamp(Math.abs(v) - 1) * 0.5 + clamp(Math.abs(v)) * 0.04);
  const visibility = useTransform(opacity, (v) => (v <= 0 ? "hidden" : "visible"));
  useImperativeHandle(ref, () => (f, g) => {
    const p = poseOf(g, f);
    transform.set(cssTransform(p));
    opacity.set(p.op);
    o.set(f.o);
    ry.set(p.ry);
    bo.set(f.bo);
  }, [transform, opacity, o, ry, bo]);
  return (
    <motion.div className={s.slide} data-active="true" style={{ transform, opacity, visibility, "--glow": GLOW } as unknown as CSSProperties}>
      <motion.div className={d.device} style={{ "--ry": ry, "--bo": bo } as unknown as CSSProperties}>
        <div className={d.lid}>
          <div className={d.housing}>
            <div className={d.bezel}>
              <span className={d.camera} />
              <div className={`${s.window} ${d.screenWindow}`}>
                <WindowChrome />
                <div className={s.screen}><AnalyticsScreen /><Note /></div>
                <span className={s.sheen} />
                <motion.span className={s.shade} style={{ opacity: shade }} />
                <motion.span className={s.edge} style={{ opacity: lit }} />
                <motion.span className={s.rim} style={{ opacity: lit }} />
              </div>
            </div>
          </div>
          {geo && <div style={breakoutBox(geo)}><AnalyticsBreakout /></div>}
        </div>
        <span className={`${d.face} ${d.faceLeft}`} />
        <span className={`${d.face} ${d.faceRight}`} />
        <span className={`${d.face} ${d.faceTop}`} />
        <span className={`${d.face} ${d.faceBottom}`} />
        <span className={d.back}><StairMark className={d.backMark} /></span>
      </motion.div>
      <motion.span className={s.halo} style={{ opacity: lit }} />
    </motion.div>
  );
}


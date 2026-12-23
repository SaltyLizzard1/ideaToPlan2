"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import s from "@/components/exhibit/exhibit.module.css";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import c from "@/components/carousel-optimized/carousel.module.css";
import m from "./motion.module.css";
import { breakoutBox, GLOW, Note, WindowChrome } from "@/components/analytics-lab/CssDevice";
import { HOLD_MS, layoutGeo, type Geo } from "@/components/analytics-lab/timeline";
import { LiveBreakout, LiveScreen } from "./AnalyticsLive";
import { STUDIES, type Variant } from "./sequence";

const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const GAP_MS = 700;

/** The Analytics display alone, camera still, with the carousel's own rise, hold and return. */
export default function Solo({ variant }: { variant: Variant }) {
  const stage = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [round, setRound] = useState(0);
  const on = useRef(true);
  on.current = playing;

  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setReduced(q.matches);
    f();
    q.addEventListener("change", f);
    return () => q.removeEventListener("change", f);
  }, []);
  useLayoutEffect(() => {
    const el = stage.current!;
    const f = () => {
      const cw = Math.min(el.clientWidth * 0.86, (el.clientHeight - 150) * 1.18);
      setGeo(layoutGeo(cw / (el.clientWidth < 900 ? 0.8 : 0.44), el.clientHeight, window.innerWidth));
    };
    f();
    const ro = new ResizeObserver(f);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (reduced || !geo) return;
    let raf = 0, last = performance.now(), t = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(100, now - last);
      last = now;
      // Paused: finish rising, then stay out.
      if (on.current || t < HOLD_MS * 0.26) t += dt;
      if (t > HOLD_MS + GAP_MS) { t = 0; setRound((n) => n + 1); }
      const ph = t / HOLD_MS;
      box.current?.style.setProperty("--bo", (ph >= 1 ? 0 : smooth(0.07, 0.25, ph) * (1 - smooth(0.8, 0.95, ph))).toFixed(4));
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced, geo]);

  return (
    <div className={m.solo}>
      <div ref={stage} className={m.scene} style={{ perspective: geo ? `${Math.round(geo.cw * 2.37)}px` : undefined, perspectiveOrigin: "52% 40%" }}>
        {geo && (
          <div className={c.opt} style={{ position: "absolute", left: "50%", top: `calc(50% - 40px)`, width: geo.cw, marginLeft: -geo.cw / 2, marginTop: -geo.H / 2, transform: "rotateY(13deg) rotateX(4deg) rotateZ(-7.5deg)", "--glow": GLOW, "--cw": `${geo.cw}px`, "--ry": 13 } as CSSProperties}>
            <div className={d.device}>
              <div className={d.lid}>
                <div className={`${d.housing} ${c.mirror}`}>
                  <div className={d.bezel}>
                    <span className={d.camera} />
                    <div className={`${s.window} ${d.screenWindow}`}>
                      <WindowChrome />
                      <div className={`${s.screen} ${c.screen}`}><LiveScreen k={k} variant={variant} /><Note /></div>
                      <span className={s.sheen} /><span className={s.edge} /><span className={s.rim} />
                    </div>
                  </div>
                </div>
                {!reduced && <div ref={box} style={breakoutBox(geo)}><LiveBreakout key={round} k={k} variant={variant} playing={playing} onSettle={setK} /></div>}
              </div>
              {[d.faceLeft, d.faceRight, d.faceTop, d.faceBottom].map((f) => <span key={f} className={`${d.face} ${f}`} />)}
            </div>
            <span className={s.halo} />
          </div>
        )}
      </div>
      <nav className={m.panel} aria-label="Motion studies">
        {(["a", "b"] as const).map((v) => <a key={v} href={`/prototype/analytics-lab/analytics-motion/${v}`} aria-current={v === variant ? "page" : undefined}>{v.toUpperCase()}: {STUDIES[v].name}</a>)}
        {!reduced && <button type="button" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>}
        <a href={`/prototype/analytics-lab/carousel-motion/${variant}`}>See {variant.toUpperCase()} in the carousel</a>
        <span>Prototype · synthetic data</span>
      </nav>
    </div>
  );
}

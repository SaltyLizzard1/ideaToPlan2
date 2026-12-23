"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import l from "./lab.module.css";
import { OptimizedCssDevice } from "./CssDevice";
import { webglUsable } from "./gpuName";
import { labStats, type Draw, type Frame, type Geo } from "./timeline";
import type { GlHandle } from "./webgl";

/**
 * The CSS display paints first and stays until the WebGL one has drawn its first
 * frame, so the page never waits for Three.js. It also remains as the fallback
 * for reduced motion, missing or software WebGL, and a lost context; in those
 * cases (except a lost context) Three.js is not downloaded.
 */
export default function WebglDevice({ geo, reduced, force, onReady, ref }: { geo: Geo | null; reduced: boolean; force: boolean; onReady: (note: string) => void; ref: Ref<Draw> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const css = useRef<Draw>(null);
  const gl = useRef<GlHandle | null>(null);
  const last = useRef<Frame>({ o: 0, bo: 0, yaw: 0, pitch: 0 });
  const latest = useRef<Geo | null>(null);
  const [mode, setMode] = useState<"poster" | "gl" | "fallback">("poster");
  latest.current = geo;

  useImperativeHandle(ref, () => (f, g) => {
    last.current = f;
    if (gl.current) gl.current.draw(f, g);
    else css.current?.(f, g);
  }, []);

  const has = !!geo;
  useEffect(() => {
    if (!has) return;
    const fall = (why: string) => { labStats.fallback = why; setMode("fallback"); onReady(why); };
    if (reduced) return fall("reduced motion: still CSS display, Three.js not loaded");
    if (!webglUsable(force)) return fall("no hardware WebGL: CSS display, Three.js not loaded");
    let dead = false;
    import("./webgl")
      .then(async ({ createScene }) => {
        const g = latest.current;
        if (dead || !g || !canvas.current) return;
        const h = await createScene(canvas.current, () => poster.current?.querySelector<SVGSVGElement>("[data-lab-screen] svg") ?? null, g, () => {
          gl.current = null;
          fall("WebGL context lost: CSS display");
        });
        if (dead) return h.dispose();
        h.draw(last.current, g);
        gl.current = h;
        setMode("gl");
        onReady("");
      })
      .catch((e) => { console.error("WebGL display failed, using CSS", e); fall("WebGL failed to start: CSS display"); });
    return () => { dead = true; gl.current?.dispose(); gl.current = null; };
  }, [has, reduced, force, onReady]);

  useEffect(() => {
    if (geo && gl.current) gl.current.resize(geo).then(() => gl.current?.draw(last.current, geo));
  }, [geo]);

  return (
    <>
      {/* Kept in the page, not drawn, while WebGL runs: it is the source artwork and the fallback. */}
      <div ref={poster} className={l.poster} style={{ perspective: "inherit", perspectiveOrigin: "inherit", display: mode === "gl" ? "none" : undefined }}>
        <OptimizedCssDevice geo={geo} ref={css} still={reduced} />
      </div>
      <canvas ref={canvas} className={l.canvas} style={{ visibility: mode === "gl" ? "visible" : "hidden" }} aria-hidden="true" />
    </>
  );
}

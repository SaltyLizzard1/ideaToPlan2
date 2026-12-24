import { useEffect, useRef } from "react";

type Frame = Record<string, Record<string, string>>;
const FINISH_MS = 320;

/**
 * Plays a drawing once while its display is in front, writing only what changed.
 * Leaving or pausing finishes it quickly, so it always rests on a finished state.
 */
export function usePlayback(frame: (t: number, bo: number) => Frame, length: number, playing: boolean, onDone: (done: boolean) => void) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ playing, onDone });
  useEffect(() => { live.current = { playing, onDone }; });
  useEffect(() => {
    const el = root.current, holder = el?.parentElement;
    if (!el || !holder) return;
    const parts = new Map<string, SVGElement[]>(), drawn = new Map<string, string>();
    el.querySelectorAll<SVGElement>("[data-k]").forEach((e) => parts.set(e.dataset.k!, [...(parts.get(e.dataset.k!) ?? []), e]));
    live.current.onDone(false);
    let raf = 0, last = performance.now(), t = 0, before = 0, rate = 1, told = false, was = live.current.playing, key = "";
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(100, now - last);
      last = now;
      const bo = Number(holder.style.getPropertyValue("--bo")) || 0;
      const leaving = bo < before - 0.0005 || (was && !live.current.playing);
      was = live.current.playing;
      before = bo;
      if (t > 0 || bo > 0.45) {
        if (leaving && rate === 1) rate = Math.max(1, (length - t) / FINISH_MS);
        t = Math.min(length, t + dt * rate);
      }
      if (t === length && !told) { told = true; live.current.onDone(true); }
      const next = `${t}|${bo}`;
      if (next === key) return;
      key = next;
      for (const [k, values] of Object.entries(frame(t, bo))) for (const [name, v] of Object.entries(values)) {
        const id = `${k}.${name}`;
        if (drawn.get(id) === v) continue;
        drawn.set(id, v);
        for (const e of parts.get(k) ?? []) { if (name === "text") e.textContent = v; else e.setAttribute(name, v); }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); live.current.onDone(true); };
  }, [frame, length]);
  return root;
}

"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { LiveScreen } from "@/components/analytics-motion/AnalyticsLive";
import { AutomationAt } from "@/components/automation/Automation";
import { RUN_MS } from "@/components/automation/engine";
import { ORDER } from "@/components/carousel-optimized/OptimizedCarousel";
import { MediaScreen, PlanningScreen } from "@/components/coverflow/AppScreens";
import { APPS, type AppId } from "@/components/coverflow/apps";
import { inquiryMailto } from "@/lib/inquiry";
import { OFFERINGS, WHOLE, type View } from "./offerings";
import QylatDetail from "./QylatDetail";
import o from "./open.module.css";

const END: Partial<Record<AppId, number>> = { n8n: RUN_MS };
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The clock of a story: runs through the chosen part, or shows its end. */
function useClock(part: [number, number] | undefined, end: number, key: string) {
  const [now, setNow] = useState({ key: "", t: end });
  useEffect(() => {
    if (!part || calm()) return;
    let raf = 0, last = performance.now(), t = part[0];
    const loop = (at: number) => {
      t = Math.min(part[1], t + Math.min(60, at - last));
      last = at;
      setNow({ key, t });
      if (t < part[1]) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [part, key]);
  if (!part) return end;
  return now.key === key ? now.t : part[typeof window !== "undefined" && calm() ? 1 : 0];
}

function Drawing({ id, t, step, narrow }: { id: AppId; t: number; step: number; narrow: boolean }): ReactNode {
  if (id === "analytics") return <LiveScreen k={0} variant="live" />;
  if (id === "n8n") return <AutomationAt t={t} />;
  if (id === "qylat") return <QylatDetail step={step} narrow={narrow} />;
  return id === "media" ? <MediaScreen /> : <PlanningScreen />;
}

/** One screen, large and facing the visitor. Steps bring part of it closer. */
export default function OpenScreen({ id, from, onShow, onClose }: { id: AppId; from: DOMRect | null; onShow: (id: AppId) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLElement>(null);
  const [at, setAt] = useState<{ id: AppId; step: number }>({ id, step: -1 });
  const step = at.id === id ? at.step : -1;
  const [size, setSize] = useState<{ w: number; h: number; phone: boolean } | null>(null);
  const it = OFFERINGS[id], here = ORDER.indexOf(id), app = APPS.find((a) => a.id === id)!;
  const next = ORDER[(here + 1) % ORDER.length];
  const current = step >= 0 ? it.steps[step] : null;
  const t = useClock(current?.play, END[id] ?? 0, `${id}-${step}`);

  // On a phone the QYLAT screen is a page of its own, at its own size.
  const flows = id === "qylat" && !!size?.phone;

  useLayoutEffect(() => {
    const d = dialog.current, f = frame.current;
    if (!d || !f) return;
    if (!d.open) d.showModal();
    const measure = () => setSize({ w: f.clientWidth, h: f.clientHeight, phone: window.innerWidth < 900 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(f);
    // Grows from the screen that was clicked.
    if (from && !calm()) {
      const r = f.getBoundingClientRect();
      f.animate([
        { transformOrigin: "0 0", transform: `translate(${from.left - r.left}px, ${from.top - r.top}px) scale(${from.width / r.width}, ${from.height / r.height})`, opacity: 0.4 },
        { transformOrigin: "0 0", transform: "none", opacity: 1 },
      ], { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    }
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when it opens
  }, []);

  useEffect(() => {
    const el = tabs.current?.querySelector<HTMLElement>("[aria-current=true]"), row = tabs.current;
    if (el && row) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.clientWidth) / 2, behavior: calm() ? "auto" : "smooth" });
  }, [id]);

  useEffect(() => {
    if (flows) dialog.current?.scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" });
  }, [flows, step]);

  const show = (to: AppId) => { setAt({ id: to, step: -1 }); onShow(to); };
  const go = (to: number) => setAt({ id, step: to });
  const forward = () => (step < it.steps.length - 1 ? go(step + 1) : show(next));

  const view: View = !current ? WHOLE : size?.phone ? current.view : current.wide ?? WHOLE;
  let transform = "none";
  if (size && !flows) {
    const k = Math.min(size.w / view[2], size.h / view[3]);
    // Centred on the part, without showing anything beyond the drawing where it can be avoided.
    const place = (room: number, all: number, start: number, len: number) => {
      const v = room / 2 - (start + len / 2) * k;
      return all * k <= room ? (room - all * k) / 2 : Math.min(0, Math.max(room - all * k, v));
    };
    transform = `translate(${place(size.w, 1280, view[0], view[2]).toFixed(2)}px, ${place(size.h, 800, view[1], view[3]).toFixed(2)}px) scale(${k.toFixed(4)})`;
  }

  return (
    <dialog ref={dialog} className={o.open} aria-labelledby="open-title" onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); show(next); }
        if (e.key === "ArrowLeft") { e.preventDefault(); show(ORDER[(here - 1 + ORDER.length) % ORDER.length]); }
      }}>
      <header className={o.top}>
        <nav ref={tabs} className={o.tabs} aria-label="Services">
          {ORDER.map((a) => <button key={a} type="button" aria-current={a === id ? "true" : undefined} onClick={() => show(a)}>{OFFERINGS[a].title}</button>)}
        </nav>
        <button type="button" className={o.close} onClick={() => dialog.current?.close()}>
          Close <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
        </button>
      </header>

      <div className={o.body}>
        <figure className={o.figure}>
        {/* A click on the screen does what the button beside it does. */}
        <div ref={frame} className={o.frame} data-screen={id} data-flows={flows ? "" : undefined} onClick={forward}>
          <div key={id} className={o.drawing} data-own={id === "qylat" ? "" : undefined} style={{ transform, visibility: size ? undefined : "hidden" }} data-ready={size ? "" : undefined}>
            <Drawing id={id} t={t} step={step} narrow={flows} />
          </div>
        </div>
        <figcaption className={o.note}>{it.note}</figcaption>
        </figure>

        <div className={o.side}>
          <h2 id="open-title">{it.title}</h2>
          <p className={o.intro}>{it.intro}</p>
          <ol className={o.steps}>
            {it.steps.map((s, i) => (
              <li key={s.title}>
                <button type="button" aria-pressed={i === step} onClick={() => go(i === step ? -1 : i)}>
                  <span className={o.num} aria-hidden="true">{i + 1}</span>
                  <span><strong>{s.title}</strong><span className={o.text}>{s.text}</span></span>
                </button>
              </li>
            ))}
          </ol>
          <div className={o.actions}>
            <button type="button" className={o.forward} onClick={forward}>
              {step < 0 ? "Walk me through it" : step < it.steps.length - 1 ? "Next step" : `Next: ${OFFERINGS[next].title}`} <span aria-hidden="true">→</span>
            </button>
            <a href={inquiryMailto(it.title)}>Discuss your project</a>
            {app.caseStudy && <Link href={app.caseStudy}>Read the case study</Link>}
          </div>
        </div>
      </div>
      <p className={o.sr} aria-live="polite">{current ? `${current.title}. ${current.text}` : it.title}</p>
    </dialog>
  );
}

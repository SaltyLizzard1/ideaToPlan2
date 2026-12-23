"use client";

import { useEffect, useRef, type SVGProps } from "react";
import { FileText, SearchCheck, Send, UserCheck, Wrench } from "lucide-react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import { screenTone, tone } from "@/components/carousel-refined/analyticsData";
import a from "./automation.module.css";
import { BAD, COLORS, EDGES, frame, H, NODES, OK, PANEL, R, ROWS, STORY_MS, W, type NodeId } from "./story";

const FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";
const INK = "#F4F5F7";
const ICON: Record<NodeId, typeof Send> = { draft: FileText, check: SearchCheck, fix: Wrench, approve: UserCheck, send: Send };
const T = ({ x, y, size, o = 1, w = 500, c = INK, anchor, children }: { x: number; y: number; size: number; o?: number; w?: number; c?: string; anchor?: "end"; children: string }) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={w} fill={c} fillOpacity={o} textAnchor={anchor}>{children}</text>
);
const Mark = ({ ok, c }: { ok: boolean; c: string }) => (
  <>
    <circle r="14" fill={c} />
    {ok ? <path d="M-6 0.5l4.2 4.4l8 -9" fill="none" stroke="#06130D" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M0 -6.5V1.5M0 6.2v.1" fill="none" stroke="#2A0805" strokeWidth="3.6" strokeLinecap="round" />}
  </>
);

/** Everything that never moves. */
function Ground() {
  return (
    <g>
      <rect width="1280" height="800" fill="#081224" />
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={i * 104 + 16} x2={i * 104 + 16} y1="64" y2="800" stroke={INK} strokeOpacity="0.025" />)}
      <rect width="1280" height="64" fill="#0A0F17" />
      <T x={32} y={41} size={20} w={600}>Plan pipeline</T>
      <T x={1248} y={41} size={16} c="#E8D3A3" anchor="end">Illustrative run, not customer data</T>
      {EDGES.map((e) => <path key={e.id} d={e.d} stroke={INK} strokeOpacity="0.2" strokeWidth="4" fill="none" />)}
    </g>
  );
}

/** Everything that can move, at one instant. */
function Pipeline({ t, bo, raised = false }: { t: number; bo: number; raised?: boolean }) {
  const f = frame(t, bo, raised);
  const ink = raised ? screenTone : (c: string) => c;
  // Attributes for one element, named as React wants them, plus the key the loop finds it by.
  const at = (k: string): SVGProps<never> => {
    const { text: _text, ...rest } = f[k];
    void _text;
    return { "data-k": k, ...Object.fromEntries(Object.entries(rest).map(([n, v]) => [n.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), v])) } as SVGProps<never>;
  };
  return (
    <g>
      {EDGES.map((e) => <path key={e.id} d={e.d} pathLength={1} strokeDasharray="1.001 2" stroke={ink(e.color)} strokeWidth="5" fill="none" {...at(e.id)} />)}
      <path fill={ink("#050B16")} {...at("panel-side")} />
      <g {...at("panel-face")}>
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={R} fill={ink("#10223F")} stroke={ink("#6E86A8")} strokeOpacity="0.6" strokeWidth="1.5" />
        <text x={PANEL.x + 28} y={PANEL.y + 62} fontFamily={FONT} fontSize="35" fontWeight="600" {...at("status")}>{f.status.text}</text>
        {ROWS.map(([name], i) => (
          <g key={name} transform={`translate(${PANEL.x + 44 + i * 170} ${PANEL.y + 126})`}>
            <circle r="13" fill="none" stroke={INK} strokeOpacity="0.32" strokeWidth="2" />
            <g {...at(`${name}-bad`)}><Mark ok={false} c={ink(BAD)} /></g>
            <g {...at(`${name}-ok`)}><Mark ok c={ink(OK)} /></g>
            <T x={26} y={8} size={23}>{name}</T>
          </g>
        ))}
      </g>
      {NODES.map(({ id, x, y, label, sub }) => {
        const Icon = ICON[id], c = ink(COLORS[id]), low = id === "fix" ? 56 : 0;
        return (
          <g key={id}>
            {raised && <path fill="#02060F" fillOpacity="0.42" {...at(`${id}-shade`)} />}
            <path fill={tone(c, -0.42)} {...at(`${id}-side`)} />
            <g {...at(`${id}-face`)}>
              <g transform={`translate(${x} ${y})`}>
                <rect width={W} height={H} rx={R} {...at(`${id}-fill`)} />
                <rect x="1" y="1" width={W - 2} height={H - 2} rx={R - 1} fill="none" stroke={tone(c, 0.25)} strokeWidth="2" {...at(`${id}-lit`)} />
                <Icon x={18} y={20 + low} width={30} height={30} color={c} strokeWidth={2.2} />
                <T x={58} y={44 + low} size={23} w={600}>{label}</T>
                <T x={20} y={74 + low} size={16.5} o={0.82}>{sub}</T>
                {id === "approve" && <><circle cx="48" cy="106" fill="none" stroke={c} strokeWidth="3" {...at("ask")} /><circle cx="48" cy="106" r="17" fill="none" stroke={c} strokeOpacity="0.6" strokeWidth="2" /><g {...at("stamp")}><g transform="scale(1.3)"><Mark ok c={c} /></g></g></>}
                {id === "send" && <g {...at("sent")}><g transform="scale(1.3)"><Mark ok c={c} /></g></g>}
              </g>
            </g>
          </g>
        );
      })}
      <g {...at("doc")}>
        <path d="M-15 -21h22l12 12v36h-34z" fill="#02060F" fillOpacity="0.4" />
        <path d="M-19 -26h24l12 12v38h-36z" fill="#F2F6FB" />
        <path d="M5 -26l12 12h-12z" fill="#B7C6DA" />
        <path d="M-12 -8h16v3.5h-16zM-12 8h20v3.5h-20zM-12 15h13v3.5h-13z" fill="#8FA3BD" />
        <rect x="-12" y="0" width="22" height="4" {...at("doc-line")} />
        <g {...at("doc-bad")}><Mark ok={false} c={ink(BAD)} /></g>
        <g {...at("doc-ok")}><Mark ok c={ink(OK)} /></g>
      </g>
    </g>
  );
}

/** The screen at rest: the finished run, or the start of one about to play. */
export function AutomationScreen({ done }: { done: boolean }) {
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Illustration of a supervised automation: a plan is drafted, checked, corrected, checked again, approved by a person, then delivered">
      <Ground />
      <Pipeline t={done ? STORY_MS : 0} bo={0} />
    </svg>
  );
}

/** Going back early or pausing: the run finishes this quickly instead of stopping halfway. */
const FINISH_MS = 320;

/** The same drawing, coming out of the screen and telling the story once per visit. */
export function AutomationBreakout({ playing, onDone }: { playing: boolean; onDone: (done: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ playing, onDone });
  useEffect(() => { live.current = { playing, onDone }; });

  useEffect(() => {
    const el = root.current, holder = el?.parentElement;
    if (!el || !holder) return;
    const parts = new Map([...el.querySelectorAll<SVGElement>("[data-k]")].map((e) => [e.dataset.k!, e]));
    const drawn = new Map<string, string>();
    const paint = (t: number, bo: number) => {
      for (const [k, attrs] of Object.entries(frame(t, bo, true))) for (const [name, v] of Object.entries(attrs)) {
        const id = `${k}.${name}`;
        if (drawn.get(id) === v) continue;
        drawn.set(id, v);
        const e = parts.get(k);
        if (!e) continue;
        if (name === "text") e.textContent = v;
        else e.setAttribute(name, v);
      }
    };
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
        if (leaving && rate === 1) rate = Math.max(1, (STORY_MS - t) / FINISH_MS);
        t = Math.min(STORY_MS, t + dt * rate);
      }
      if (t === STORY_MS && !told) { told = true; live.current.onDone(true); }
      const next = `${t}|${bo}`;
      if (next !== key) { key = next; paint(t, bo); }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); live.current.onDone(true); };
  }, []);

  return (
    <div ref={root} className={d.breakout} aria-hidden="true">
      <div className={a.sheet}><svg viewBox="0 0 1280 800"><Ground /></svg></div>
      <svg viewBox="20 120 1240 520" className={a.live}><Pipeline t={0} bo={0} raised /></svg>
    </div>
  );
}

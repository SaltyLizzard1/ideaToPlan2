"use client";

import { useEffect, useRef, type SVGProps } from "react";
import { Braces, BrainCircuit, FileCheck2, IterationCw, ScanSearch, ShieldCheck, Split, UserRoundCheck, Webhook } from "lucide-react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import { screenTone, tone } from "@/components/carousel-refined/analyticsData";
import a from "./automation.module.css";
import { N8N_MARK, NODE_MARK } from "./brands";
import { BAD, CHECKS, frame, H, halfEdge, LIST, NODES, OK, PANEL, PORTS, ROLE, RUN_MS, W, WIRES, type NodeId } from "./engine";

const FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";
const INK = "#F4F5F7";
const ICON: Record<NodeId, typeof Split> = { order: Webhook, research: ScanSearch, figures: Braces, write: BrainCircuit, validate: ShieldCheck, route: Split, correct: IterationCw, approve: UserRoundCheck, deliver: FileCheck2 };
const T = ({ x, y, size, o = 1, w = 500, c = INK, anchor, children }: { x: number; y: number; size: number; o?: number; w?: number; c?: string; anchor?: "end"; children: string }) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={w} fill={c} fillOpacity={o} textAnchor={anchor}>{children}</text>
);
const Mark = ({ ok, c }: { ok: boolean; c: string }) => (
  <>
    <circle r="14" fill={c} />
    {ok ? <path d="M-6.4 0.5l4.4 4.6l8.2 -9.2" fill="none" stroke="#06130D" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M0 -6.8V1.6M0 6.4v.1" fill="none" stroke="#2A0805" strokeWidth="3.7" strokeLinecap="round" />}
  </>
);

/** Everything that never moves. */
function Ground({ id }: { id: string }) {
  return (
    <g>
      <defs>
        <pattern id={`${id}Grid`} width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="1.1" fill="#7FA6D8" opacity="0.2" /></pattern>
        <radialGradient id={`${id}Depth`} cx="0.55" cy="0.42" r="0.75"><stop offset="0" stopColor="#0F2444" /><stop offset="1" stopColor="#060D1B" /></radialGradient>
      </defs>
      <rect width="1280" height="800" fill={`url(#${id}Depth)`} />
      <rect width="1280" height="800" fill={`url(#${id}Grid)`} />
      <rect width="1280" height="60" fill="#070D18" />
      {N8N_MARK && <image href={N8N_MARK} x="30" y="14" width="64" height="32" />}
      <T x={N8N_MARK ? 108 : 32} y={41} size={27} w={600}>{N8N_MARK ? "Plan orchestration" : "n8n · Plan orchestration"}</T>
      <T x={1248} y={41} size={23} c="#E8D3A3" anchor="end">Illustrative run, based on a real workflow</T>
    </g>
  );
}

/** Everything that can move, at one instant. */
function Pipeline({ t, bo, raised = false }: { t: number; bo: number; raised?: boolean }) {
  const f = frame(t, bo, raised);
  const ink = raised ? screenTone : (c: string) => c;
  const id = raised ? "anR" : "anF";
  // Attributes for one element, named as React wants them, plus the key the loop finds it by.
  const at = (k: string): SVGProps<never> => {
    const { text: _text, ...rest } = f[k];
    void _text;
    return { "data-k": k, ...Object.fromEntries(Object.entries(rest).map(([n, v]) => [n.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), v])) } as SVGProps<never>;
  };
  const dash = { pathLength: 1, strokeDasharray: "1.001 2", fill: "none" };
  return (
    <g>
      <defs>
        <linearGradient id={`${id}Glass`} x1="0" y1="0" x2="0.55" y2="1"><stop offset="0" stopColor="#9CC4FF" stopOpacity="0.2" /><stop offset="0.45" stopColor="#6C93D0" stopOpacity="0.05" /><stop offset="1" stopColor="#3E62A0" stopOpacity="0.12" /></linearGradient>
        <linearGradient id={`${id}Rim`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D6E8FF" stopOpacity="0.75" /><stop offset="0.4" stopColor="#7FA6D8" stopOpacity="0.28" /><stop offset="1" stopColor="#7FA6D8" stopOpacity="0.4" /></linearGradient>
        <radialGradient id={`${id}Head`}><stop offset="0" stopColor="#fff" stopOpacity="0.95" /><stop offset="0.18" stopColor="currentColor" stopOpacity="0.75" /><stop offset="0.5" stopColor="currentColor" stopOpacity="0.2" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></radialGradient>
      </defs>
      {raised && <path fill="#01040B" fillOpacity="0.42" {...at("shade")} />}
      <path fill={ink("#2A5590")} fillOpacity="0.34" stroke={ink("#A9CBF5")} strokeOpacity="0.5" strokeWidth="1.2" {...at("depth")} />
      <path fill={ink("#1C3A66")} fillOpacity="0.36" stroke={ink("#A9CBF5")} strokeOpacity="0.3" strokeWidth="1.2" {...at("panel-depth")} />
      <g {...at("front")}>
        {/* cables */}
        {WIRES.map((w) => (
          <g key={w.id}>
            <path d={w.d} fill="none" stroke={ink("#02060F")} strokeOpacity="0.55" strokeWidth="7" />
            <path d={w.d} fill="none" stroke={ink("#8FB4E4")} strokeOpacity="0.32" strokeWidth="2" />
            <path d={w.d} {...dash} strokeWidth="3" strokeOpacity="0.85" {...at(`${w.id}-lit`)} />
          </g>
        ))}
        <text x="962" y="380" fontFamily={FONT} fontSize="22" fontWeight="600" {...at("say-correct")}>Needs correction</text>
        <text x="1232" y="380" fontFamily={FONT} fontSize="22" fontWeight="600" textAnchor="end" {...at("say-pass")}>Pass</text>

        {/* modules */}
        {NODES.map(({ id: k, x, y, title, tech, role }) => {
          const mark = NODE_MARK[k], Icon = ICON[k], c = ink(ROLE[role].color);
          return (
            <g key={k} transform={`translate(${x} ${y})`}>
              <rect x="-4" y="-4" width={W + 8} height={H + 8} rx="18" fill="none" strokeWidth="12" {...at(`${k}-glow`)} />
              <rect width={W} height={H} rx="14" fill={ink("#0A1830")} fillOpacity="0.86" />
              <rect width={W} height={H} rx="14" fill={`url(#${id}Glass)`} />
              <rect width={W} height={H} rx="14" {...at(`${k}-tint`)} />
              <rect x="0.75" y="0.75" width={W - 1.5} height={H - 1.5} rx="13.3" fill="none" stroke={`url(#${id}Rim)`} strokeWidth="1.5" />
              {/* These are entered from the right, so their edge lights from there. */}
              <g strokeWidth="2.4" transform={k === "correct" || k === "approve" || k === "deliver" ? `translate(${W} 0) scale(-1 1)` : undefined} {...at(`${k}-edge`)}><path d={halfEdge(true)} {...dash} /><path d={halfEdge(false)} {...dash} /></g>
              <circle cx="48" cy="45" r="30" fill={c} fillOpacity="0.13" stroke={c} strokeOpacity="0.3" strokeWidth="2.5" />
              <circle cx="48" cy="45" r="30" {...dash} strokeWidth="3" strokeLinecap="butt" transform="rotate(-90 48 45)" {...at(`${k}-ring`)} />
              {k === "approve" && <circle cx="48" cy="45" fill="none" stroke={c} strokeWidth="2" {...at("ask")} />}
              {k === "deliver" && [0, 1].map((i) => <circle key={i} cx="48" cy="45" fill="none" stroke={c} strokeWidth="2.5" {...at(`sent-${i}`)} />)}
              {mark ? <image href={mark} x="30" y="27" width="36" height="36" /> : <Icon x={31} y={28} width={34} height={34} color={tone(c, 0.3)} strokeWidth={2} />}
              <T x={94} y={39} size={32} w={600}>{title[0]}</T>
              <T x={94} y={72} size={32} w={600}>{title[1]}</T>
              <T x={20} y={107} size={24} w={500} c={tone(c, 0.62)}>{tech}</T>
              <g {...at(`${k}-ok`)}><Mark ok c={ink(role === "human" ? ROLE.human.color : OK)} /></g>
              <g {...at(`${k}-bad`)}><Mark ok={false} c={ink(BAD)} /></g>
            </g>
          );
        })}
        {PORTS.map((p) => (
          <g key={p.key} transform={`translate(${p.at[0]} ${p.at[1]})`}>
            <circle r="7.5" fill={ink("#0A1830")} stroke={ink("#9DBDE8")} strokeOpacity="0.7" strokeWidth="1.6" />
            <circle r="3.6" {...at(p.key)} />
          </g>
        ))}

        {/* the pulse */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path strokeWidth="20" strokeOpacity="0.17" {...at("pulse-wide")} />
          <path strokeWidth="9" strokeOpacity="0.48" {...at("pulse-mid")} />
          <path strokeWidth="1.5" strokeOpacity="0.85" {...at("arc-0")} />
          <path strokeWidth="1.2" strokeOpacity="0.6" {...at("arc-1")} />
          <path strokeWidth="3.4" {...at("pulse-core")} />
          <circle strokeWidth="2.5" {...at("hit")} />
        </g>
        <g {...at("pulse-head")}><circle r="33" fill={`url(#${id}Head)`} /></g>

        {/* what is happening now */}
        <g transform={`translate(${PANEL.x} ${PANEL.y})`}>
          <rect width={PANEL.w} height={PANEL.h} rx="14" fill={ink("#0A1830")} fillOpacity="0.88" />
          <rect width={PANEL.w} height={PANEL.h} rx="14" fill={`url(#${id}Glass)`} />
          <rect x="0.75" y="0.75" width={PANEL.w - 1.5} height={PANEL.h - 1.5} rx="13.3" fill="none" strokeOpacity="0.55" strokeWidth="1.5" {...at("panel-edge")} />
          <text x="28" y="75" fontFamily={FONT} fontSize="42" fontWeight="600" {...at("status")}>{f.status.text}</text>
          <text x={PANEL.w - 26} y="53" fontFamily={FONT} fontSize="26" fontWeight="600" textAnchor="end" {...at("role")}>{f.role.text}</text>
          <text x={PANEL.w - 26} y="88" fontFamily={FONT} fontSize="24" fontWeight="500" fill={INK} fillOpacity="0.85" textAnchor="end" {...at("kind")}>{f.kind.text}</text>
        </g>
        <g transform={`translate(${LIST.x} ${LIST.y})`}>
          <rect width={LIST.w} height={LIST.h} rx="14" fill={ink("#0A1830")} fillOpacity="0.88" />
          <rect x="0.75" y="0.75" width={LIST.w - 1.5} height={LIST.h - 1.5} rx="13.3" fill="none" stroke={`url(#${id}Rim)`} strokeOpacity="0.7" strokeWidth="1.5" />
          {CHECKS.map(([name], i) => (
            <g key={name} transform={`translate(38 ${26 + i * 35})`}>
              <circle r="13" fill="none" stroke={INK} strokeOpacity="0.35" strokeWidth="2" />
              <g {...at(`${name}-bad`)}><Mark ok={false} c={ink(BAD)} /></g>
              <g {...at(`${name}-ok`)}><Mark ok c={ink(OK)} /></g>
              <T x={30} y={9} size={26}>{name}</T>
            </g>
          ))}
        </g>
      </g>
    </g>
  );
}

/** The screen at rest: the finished run, or the start of one about to play. */
export function AutomationScreen({ done }: { done: boolean }) {
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Illustration of a supervised automation: an order is researched, calculated, written and validated, corrected once, approved by a person, then delivered">
      <Ground id="anG" />
      <Pipeline t={done ? RUN_MS : 0} bo={0} />
    </svg>
  );
}

/** Extra time in front so the whole run and its result can be seen. */
export const AUTOMATION_LINGER_MS = 5200;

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
        if (leaving && rate === 1) rate = Math.max(1, (RUN_MS - t) / FINISH_MS);
        t = Math.min(RUN_MS, t + dt * rate);
      }
      if (t === RUN_MS && !told) { told = true; live.current.onDone(true); }
      const next = `${t}|${bo}`;
      if (next !== key) { key = next; paint(t, bo); }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); live.current.onDone(true); };
  }, []);

  return (
    <div ref={root} className={d.breakout} aria-hidden="true">
      <div className={a.sheet}><svg viewBox="0 0 1280 800"><Ground id="anS" /></svg></div>
      <svg viewBox="0 70 1280 620" className={a.live}><Pipeline t={0} bo={0} raised /></svg>
    </div>
  );
}

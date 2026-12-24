"use client";

import { useEffect, useRef, type SVGProps } from "react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import { BASE, CELL, CELLS, DEMO_MS, frame, OTHERS, othersTotal, ROWS, runway, SAVINGS, usd } from "./model";

const FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";
// The calculator page's own colors.
const INK = "#2D1A00", SOFT = "#6A5C49", PAGE = "#D6DECC", SAGE = "#91A882", LEAF = "#4F6E3E", LINE = "#C4BCA8";
const FACT = runway({});
const T = ({ x, y, size, w = 500, c = INK, anchor, children }: { x: number; y: number; size: number; w?: number; c?: string; anchor?: "middle" | "end"; children: string }) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={w} fill={c} textAnchor={anchor}>{children}</text>
);
const Row = ({ y, label, value }: { y: number; label: string; value: string }) => <><T x={72} y={y} size={27}>{label}</T><T x={556} y={y} size={27} w={600} anchor="end">{value}</T></>;

/** Everything that stays put. */
function Page() {
  return (
    <g>
      <rect width="1280" height="800" fill={PAGE} />
      <rect width="1280" height="64" fill={SAGE} />
      <image href="/prototype/qylat/logo.webp" x="28" y="4" width="156" height="56" />
      <T x={1248} y={42} size={24} w={600} anchor="end">Runway calculator</T>
      <rect x="40" y="96" width="548" height="592" rx="16" fill="#fff" stroke={LINE} strokeWidth="1.5" />
      <Row y={146} label="Savings (example)" value={usd(SAVINGS)} />
      <Row y={192} label="Cost of arriving" value={`−${usd(FACT.arrival)}`} />
      <line x1="72" x2="556" y1="218" y2="218" stroke={LINE} strokeWidth="1.5" />
      <T x={72} y={260} size={24} c={SOFT}>Each month</T>
      {ROWS.map((r, i) => <T key={r.id} x={72} y={312 + i * 58} size={27}>{r.label}</T>)}
      <Row y={312 + ROWS.length * 58} label={`${OTHERS} more costs`} value={usd(othersTotal)} />
      <line x1="72" x2="556" y1="574" y2="574" stroke={LINE} strokeWidth="1.5" />
      <T x={72} y={632} size={27} w={600}>Total with 20% buffer</T>
      <T x={640} y={136} size={27} c={SOFT}>Your money lasts</T>
    </g>
  );
}

type Frame = ReturnType<typeof frame>;
const attrs = (f: Frame, k: string): SVGProps<never> => {
  const { text: _text, ...rest } = f[k];
  void _text;
  return { "data-k": k, ...Object.fromEntries(Object.entries(rest).map(([n, v]) => [n.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), v])) } as SVGProps<never>;
};

/** Everything that answers a change. */
function Answer({ f }: { f: Frame }) {
  const at = (k: string) => attrs(f, k);
  return (
    <g>
      {ROWS.map((r, i) => (
        <g key={r.id} transform={`translate(420 ${280 + i * 58})`}>
          <rect width="140" height="46" rx="9" fill="#fff" stroke="#BFB5A0" strokeWidth="1.5" />
          <rect x="-1" y="-1" width="142" height="48" rx="10" fill="#FBF3D3" stroke="#C9A030" strokeWidth="3.5" {...at(`${r.id}-focus`)} />
          <text x="124" y="33" textAnchor="end" fontFamily={FONT} fontSize="27" fontWeight="600" fill={INK} {...at(`${r.id}-value`)}>{f[`${r.id}-value`].text}</text>
        </g>
      ))}
      <text x="556" y="634" textAnchor="end" fontFamily={FONT} fontSize="36" fontWeight="700" fill={INK} {...at("monthly")}>{f.monthly.text}</text>
      <text x="636" y="272" fontFamily={FONT} fontSize="148" fontWeight="600" fill={INK}><tspan {...at("months")}>{f.months.text}</tspan><tspan dx="22" fontSize="46" fontWeight="500">months</tspan></text>
      <text x="640" y="330" fontFamily={FONT} fontSize="29" fontWeight="600" fill={LEAF} {...at("gain")}>{f.gain.text}</text>
      {CELLS.map((c, i) => <rect key={i} x={c.x} y={c.y} width={CELL.w} height={CELL.h} rx="9" fill="#BFCAB2" />)}
      {CELLS.map((_, i) => <path key={i} fill="#26301D" fillOpacity="0.22" {...at(`h${i}`)} />)}
      {CELLS.map((_, i) => <path key={i} fill={i < BASE ? "#A67E1C" : "#3F5C31"} {...at(`s${i}`)} />)}
      {CELLS.map((_, i) => <rect key={i} width={CELL.w} height={CELL.h} rx="9" fill={i < BASE ? "#E9C95A" : "#8FB87A"} {...at(`m${i}`)} />)}
      {CELLS.map((_, i) => <text key={i} x={CELL.w / 2} y="38" textAnchor="middle" fontFamily={FONT} fontSize="24" fontWeight="600" {...at(`n${i}`)}>{i + 1}</text>)}
      <T x={640} y={566} size={24} c={SOFT}>Change a cost and every figure</T>
      <T x={640} y={598} size={24} c={SOFT}>recalculates, month by month.</T>
    </g>
  );
}

/** At rest: the calculator with the example worked out. */
export function RunwayScreen({ done }: { done: boolean }) {
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="The runway calculator from Quit Your Life and Travel: when two monthly costs are lowered, the months of savings are recalculated">
      <Page />
      <Answer f={frame(done ? DEMO_MS : 0, 0)} />
    </svg>
  );
}

const FINISH_MS = 320;
/** The answer comes out of the screen, then two costs change. Once per visit. */
export function RunwayBreakout({ playing, onDone }: { playing: boolean; onDone: (done: boolean) => void }) {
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
        if (leaving && rate === 1) rate = Math.max(1, (DEMO_MS - t) / FINISH_MS);
        t = Math.min(DEMO_MS, t + dt * rate);
      }
      if (t === DEMO_MS && !told) { told = true; live.current.onDone(true); }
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
  }, []);
  return (
    <div ref={root} className={d.breakout} aria-hidden="true">
      <div className={a.sheet}><svg viewBox="0 0 1280 800"><Page /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`} style={{ filter: "saturate(1.25) brightness(1.12)" }}><Answer f={frame(0, 0)} /></svg>
    </div>
  );
}

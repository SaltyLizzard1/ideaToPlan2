"use client";

import { useEffect, useRef, type SVGProps } from "react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import p from "./platform.module.css";
import { HEADLINE } from "./headline";
import { FEATURES, frame, H, MENU, POSTS, ROW, TOUR_MS, TRACK, W, type FeatureId } from "./tour";

const FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";
// The QYLAT site's own colors.
const INK = "#2D1A00", SAGE = "#91A882", LEAF = "#5E7B4C", BRONZE = "#7A5A10";
const T = ({ x, y, size, w = 500, c = INK, anchor, children }: { x: number; y: number; size: number; w?: number; c?: string; anchor?: "middle" | "end"; children: string }) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={w} fill={c} textAnchor={anchor}>{children}</text>
);
const Gold = ({ id }: { id: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#A67E1C" /><stop offset="0.35" stopColor="#E8C84A" /><stop offset="0.55" stopColor="#F5E070" /><stop offset="0.78" stopColor="#C9A030" /><stop offset="1" stopColor="#A67E1C" /></linearGradient>
);
const Tick = ({ c = LEAF }: { c?: string }) => <><circle r="12" fill={c} /><path d="M-5.6 0.4l3.9 4.1l7.2 -8" fill="none" stroke="#fff" strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" /></>;

/** The site itself: bright, and still. */
function Site({ id }: { id: string }) {
  const size = 0.56;
  return (
    <g>
      <defs>
        <Gold id={`${id}Gold`} />
        <linearGradient id={`${id}Dusk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1408" stopOpacity="0.5" /><stop offset="0.3" stopColor="#0B1408" stopOpacity="0.2" /><stop offset="1" stopColor="#0B1408" stopOpacity="0.05" /></linearGradient>
      </defs>
      <image href="/prototype/qylat/hero.webp" x="0" y="66" width="1280" height="736" preserveAspectRatio="xMidYMid slice" />
      <rect y="66" width="1280" height="734" fill={`url(#${id}Dusk)`} />
      <rect width="1280" height="64" fill={SAGE} />
      <rect y="64" width="1280" height="4" fill={`url(#${id}Gold)`} />
      <image href="/prototype/qylat/logo.webp" x="28" y="4" width="156" height="56" />
      {FEATURES.map((k, i) => (
        <g key={k.id}>
          <rect x={MENU[i].x} y="13" width={MENU[i].w} height="38" rx="19" fill="#fff" />
          <T x={MENU[i].x + MENU[i].w / 2} y={39} size={21} w={600} anchor="middle">{k.title}</T>
        </g>
      ))}
      {HEADLINE.map((l, i) => <path key={i} d={l.d} fill="#fff" transform={`translate(${640 - (l.width * size) / 2} ${119 + i * 55}) scale(${size})`} />)}
    </g>
  );
}

type Frame = ReturnType<typeof frame>;
const attrs = (f: Frame, k: string): SVGProps<never> => {
  const { text: _text, ...rest } = f[k];
  void _text;
  return { "data-k": k, ...Object.fromEntries(Object.entries(rest).map(([n, v]) => [n.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), v])) } as SVGProps<never>;
};

/** What each feature does, in its card's own coordinates. */
function Work({ id: feature, f, id2: id }: { id: FeatureId; f: Frame; id2: string }) {
  const at = (k: string) => attrs(f, k);
  if (feature === "quiz") return (
    <g>
      {["Writing", "Teaching", "Design", "Tech"].map((name, i) => (
        <g key={name} transform={`translate(${TRACK.x + (i % 2) * 167} ${92 + Math.floor(i / 2) * 46})`}>
          <rect width="159" height="38" rx="19" fill="#fff" stroke="#CFC6B4" strokeWidth="1.6" />
          {i === 1 && <rect width="159" height="38" rx="19" fill="#DCE8D2" stroke={LEAF} strokeWidth="2" strokeOpacity="1" {...at("quiz-pick")} />}
          <T x={18} y={27} size={23}>{name}</T>
          {i === 1 && <g transform="translate(-10 19)"><g {...at("quiz-tick")}><Tick /></g></g>}
        </g>
      ))}
      <rect x={TRACK.x} y="190" width={TRACK.w} height="9" rx="4.5" fill="#E7E0D2" />
      <rect x={TRACK.x} y="190" height="9" rx="4.5" fill={LEAF} {...at("quiz-bar")} />
    </g>
  );
  if (feature === "calculator") return (
    <g>
      <T x={TRACK.x} y={122} size={24}>Your runway</T>
      <text x={W - 22} y="124" textAnchor="end" fontFamily={FONT} fontSize="34" fontWeight="700" fill={LEAF} {...at("calc-months")}>{f["calc-months"].text}</text>
      <rect x={TRACK.x} y="158" width={TRACK.w} height="12" rx="6" fill="#E7E0D2" />
      <rect x={TRACK.x} y="158" height="12" rx="6" fill={`url(#${id}Gold)`} {...at("calc-fill")} />
      <circle cy="164" r="16" fill="#fff" stroke={BRONZE} strokeWidth="4" {...at("calc-knob")} />
    </g>
  );
  if (feature === "log") return (
    <g>
      <clipPath id={`${id}Log`}><rect x="14" y="86" width={W - 28} height={ROW * 3 + 6} /></clipPath>
      <g clipPath={`url(#${id}Log)`}>
        <g {...at("log-rows")}>
          {[...POSTS, "Wet Wipes"].map((name, i) => (
            <g key={name} transform={`translate(${TRACK.x} ${90 + i * ROW})`} {...(i === 0 ? at("log-new") : i === 3 ? at("log-old") : {})}>
              {i === 0 && <rect x="-6" y="0" width={TRACK.w + 12} height="33" rx="8" fill="#F6E9B8" />}
              <rect x="2" y="7" width="20" height="20" rx="4" fill={i === 0 ? `url(#${id}Gold)` : SAGE} />
              <T x={34} y={25} size={23}>{name}</T>
            </g>
          ))}
        </g>
      </g>
    </g>
  );
  if (feature === "story") return (
    <g>
      <clipPath id={`${id}Story`}><rect x={TRACK.x} y="86" width={TRACK.w} height="112" rx="9" /></clipPath>
      <clipPath id={`${id}Then`}><rect x={TRACK.x} y="86" height="112" {...at("story-then")} /></clipPath>
      <g clipPath={`url(#${id}Story)`}>
        <image href="/prototype/qylat/now.webp" x={TRACK.x} y="86" width={TRACK.w} height="112" preserveAspectRatio="xMidYMid slice" />
        <image href="/prototype/qylat/then.webp" x={TRACK.x} y="86" width={TRACK.w} height="112" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}Then)`} />
        <g {...at("story-line")}><rect x="-2" y="86" width="4" height="112" fill="#fff" /><circle cy="142" r="15" fill="#fff" stroke={BRONZE} strokeWidth="2.5" /><path d="M-4 137l-5 5l5 5M4 137l5 5l-5 5" fill="none" stroke={BRONZE} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></g>
      </g>
    </g>
  );
  return (
    <g {...at("work-button")}>
      <rect x="-150" y="-34" width="300" height="68" rx="34" fill={`url(#${id}Gold)`} stroke={INK} strokeWidth="1.8" />
      <g {...at("work-ask")}><T x={0} y={9} size={26} w={600} anchor="middle">Book a session</T></g>
      <g {...at("work-done")}><T x={16} y={9} size={26} w={600} anchor="middle">Session booked</T><g {...at("work-tick")}><Tick c="#3F6A35" /></g></g>
    </g>
  );
}

function Features({ f, id = "pf" }: { f: Frame; id?: string }) {
  const at = (k: string) => attrs(f, k);
  return (
    <g>
      <defs><Gold id={`${id}Gold`} /></defs>
      {FEATURES.map((k, i) => (
        <g key={k.id} {...at(`${k.id}-menu`)}>
          <rect x={MENU[i].x} y="13" width={MENU[i].w} height="38" rx="19" fill={`url(#${id}Gold)`} />
          <T x={MENU[i].x + MENU[i].w / 2} y={39} size={21} w={600} anchor="middle">{k.title}</T>
        </g>
      ))}
      {FEATURES.map((k) => <path key={k.id} fill="#0A1206" {...at(`${k.id}-shade`)} />)}
      {FEATURES.map((k) => (
        <g key={k.id} {...at(`${k.id}-card`)}>
          <path fill="#B99B4C" stroke="#F3E3A6" strokeOpacity="0.8" strokeWidth="1.4" {...at(`${k.id}-side`)} />
          <g {...at(`${k.id}-face`)}>
            <rect width={W} height={H} rx="14" fill="#FFFDF7" />
            <T x={22} y={42} size={33} w={600}>{k.title}</T>
            <T x={22} y={72} size={24} c={BRONZE}>{k.role}</T>
            <Work id={k.id} f={f} id2={id} />
            <rect x="1.5" y="1.5" width={W - 3} height={H - 3} rx="12.5" fill="none" stroke="#E8C84A" strokeWidth="3.5" {...at(`${k.id}-rim`)} />
          </g>
        </g>
      ))}
    </g>
  );
}

export function PlatformScreen() {
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Illustration of the Quit Your Life and Travel website, a platform with a quiz, a calculator, a journal, a brand story and bookings">
      <Site id="pfF" />
      {/* Shown where nothing comes out of the screen: reduced motion and the lite version. */}
      <g className={p.still}><Features f={frame(TOUR_MS, 0.86)} id="pfE" /></g>
    </svg>
  );
}

/** Extra time in front, so the last feature can finish before the display moves on. */
export const PLATFORM_LINGER_MS = 1500;
const FINISH_MS = 320;

/** The five features, coming out of the screen in turn, once per visit. */
export function PlatformBreakout({ playing }: { playing: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef(playing);
  useEffect(() => { live.current = playing; });
  useEffect(() => {
    const el = root.current, holder = el?.parentElement;
    if (!el || !holder) return;
    const parts = new Map([...el.querySelectorAll<SVGElement>("[data-k]")].map((e) => [e.dataset.k!, e]));
    const drawn = new Map<string, string>();
    let raf = 0, last = performance.now(), t = 0, before = 0, rate = 1, was = live.current, key = "";
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(100, now - last);
      last = now;
      const bo = Number(holder.style.getPropertyValue("--bo")) || 0;
      const leaving = bo < before - 0.0005 || (was && !live.current);
      was = live.current;
      before = bo;
      if (t > 0 || bo > 0.45) {
        if (leaving && rate === 1) rate = Math.max(1, (TOUR_MS - t) / FINISH_MS);
        t = Math.min(TOUR_MS, t + dt * rate);
      }
      const next = `${t}|${bo}`;
      if (next === key) return;
      key = next;
      for (const [k, values] of Object.entries(frame(t, bo))) for (const [name, v] of Object.entries(values)) {
        const id = `${k}.${name}`;
        if (drawn.get(id) === v) continue;
        drawn.set(id, v);
        const e = parts.get(k);
        if (name === "text") { if (e) e.textContent = v; } else e?.setAttribute(name, v);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div ref={root} className={d.breakout} aria-hidden="true">
      <div className={a.sheet}><svg viewBox="0 0 1280 800"><Site id="pfS" /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`}><Features f={frame(0, 0)} /></svg>
    </div>
  );
}

"use client";

import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import { Answer, attrs, Page, T, type Frame } from "@/components/runway/Runway";
import { usePlayback } from "@/components/runway/usePlayback";
import { BAR, BARS, box, BUTTON, frame, JOURNEY_MS, option, OPTIONS, PICK, QUESTION, RESULT, RESULT_AT } from "./model";
export { JOURNEY_LINGER_MS } from "./model";
import j from "./journey.module.css";

const INK = "#2D1A00", CREAM = "#FBF6E3", GOLD = "#D9B43C", LABEL = "#7A5B10";

function Bar({ title }: { title: string }) {
  return (
    <>
      <rect width="1280" height="64" fill="#91A882" />
      <image href="/prototype/qylat/logo.webp" x="28" y="4" width="156" height="56" />
      <T x={1190} y={42} size={24} w={600} anchor="end">{title}</T>
    </>
  );
}

/** The three pages, one over the other. */
function Pages({ f }: { f: Frame }) {
  return (
    <>
      <rect width="1280" height="800" fill="#D6DECC" />
      <g {...attrs(f, "j-one")}>
      <Bar title="What's Stopping You" />
      <T x={190} y={124} size={27} w={600}>{`Question ${16} of 16`}</T>
      <T x={1090} y={124} size={27} w={600} anchor="end">100%</T>
      <rect x="190" y="144" width="900" height="12" rx="6" fill={GOLD} />
      <rect x="190" y="184" width="900" height="488" rx="18" fill="#fff" stroke="#C4BCA8" strokeWidth="1.5" />
      <T x={224} y={250} size={32} w={600}>{QUESTION}</T>
      {OPTIONS.map((label, i) => {
        const o = option(i);
        return <g key={label}><path d={box(o.x, o.y, o.w, o.h)} fill="#fff" stroke="#BFB5A0" strokeWidth="1.5" /><T x={o.x + 28} y={o.y + 46} size={29}>{label}</T></g>;
      })}
      </g>
      <g {...attrs(f, "j-two")}>
        {/* The site sets this card on near black; here it stays light so the three pages read as one place. */}
        <rect width="1280" height="800" fill="#D6DECC" />
        <Bar title="Your result" />
        <rect x="190" y="92" width="900" height="418" rx="18" fill={CREAM} stroke="#C4BCA8" strokeWidth="1.5" />
        <T x={640} y={170} size={54} w={600} anchor="middle">{RESULT.heading}</T>
        {BARS.map((b) => (
          <g key={b.id}>
            <T x={238} y={b.y + 27} size={27} w={b.id === "runway" ? 700 : 500}>{b.label}</T>
            <rect x={BAR.x} y={b.y} width={BAR.w} height={BAR.h} rx="9" fill="#E3DCC6" />
            <T x={1052} y={b.y + 27} size={25} w={600} anchor="end">{`${b.score}/12`}</T>
          </g>
        ))}
        <g {...attrs(f, "j-line")}><T x={640} y={478} size={32} w={600} c={LABEL} anchor="middle">{RESULT.line}</T></g>
        <g {...attrs(f, "j-next")}>
          <rect x="190" y="530" width="900" height="152" rx="18" fill="#fff" stroke="#C4BCA8" strokeWidth="1.5" />
          <T x={640} y={570} size={26} w={600} anchor="middle">Your next move</T>
          <path d={box(254, BUTTON.y, 340, BUTTON.h)} fill="#EBD27A" stroke={INK} strokeWidth="2" />
          <T x={424} y={BUTTON.y + 44} size={27} w={600} anchor="middle">{RESULT.primary}</T>
        </g>
      </g>
      <g {...attrs(f, "j-three")}><Page title="Leap Calculator" /></g>
    </>
  );
}

/** Whatever stands out, moves or answers. */
function Live({ f }: { f: Frame }) {
  const o = option(PICK), b = BUTTON;
  return (
    <>
      <g {...attrs(f, "j-one")}>
        <path fill="#A67E1C" {...attrs(f, "j-pick-side")} />
        <g {...attrs(f, "j-pick")}><path d={box(o.x, o.y, o.w, o.h)} fill="#FBEFC4" stroke="#C9A030" strokeWidth="3" /><T x={o.x + 28} y={o.y + 46} size={29} w={600}>{OPTIONS[PICK]}</T></g>
      </g>
      <g {...attrs(f, "j-two")}>
        {BARS.map((r) => (
          <g key={r.id}>
            <path fill={r.id === "runway" ? "#8B6914" : "#5F6347"} {...attrs(f, `j-side-${r.id}`)} />
            <rect height={BAR.h} rx="9" fill={r.id === "runway" ? "#E8C84A" : "#8C906B"} {...attrs(f, `j-bar-${r.id}`)} />
          </g>
        ))}
        <g {...attrs(f, "j-next")}>
          <path fill="#4B5B40" {...attrs(f, "j-button-side")} />
          <g {...attrs(f, "j-button")}><path d={box(b.x, b.y, b.w, b.h)} fill="#D6DECC" stroke={INK} strokeWidth="2" /><T x={b.x + b.w / 2} y={b.y + 44} size={27} w={600} anchor="middle">{RESULT.secondary}</T></g>
        </g>
      </g>
      <g {...attrs(f, "j-three")}><Answer f={f} /></g>
      <g {...attrs(f, "j-cursor")}><path d="M0 0L0 46L11 36L19 54L28 50L20 33L35 32Z" fill="#fff" stroke="#14120C" strokeWidth="3" strokeLinejoin="round" /></g>
    </>
  );
}

/** At rest: the question before the visit, the calculator after it. Still versions show the result. */
export function JourneyScreen({ done }: { done: boolean }) {
  const f = frame(done ? JOURNEY_MS : 0, 0), result = frame(RESULT_AT - 200, 0);
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Quit Your Life and Travel: the last question of a test is answered, the result names what is in the way, and its link opens a calculator that works out how long savings last">
      <g className={j.moving}><Pages f={f} /><Live f={f} /></g>
      <g className={j.still}><Pages f={result} /><Live f={{ ...result, "j-cursor": { opacity: "0" } }} /></g>
    </svg>
  );
}

/** Question, result, next step. Once per visit. */
export function JourneyBreakout({ playing, onDone }: { playing: boolean; onDone: (done: boolean) => void }) {
  const root = usePlayback(frame, JOURNEY_MS, playing, onDone), f = frame(0, 0);
  return (
    <div ref={root} className={d.breakout} aria-hidden="true">
      <div className={a.sheet}><svg viewBox="0 0 1280 800"><Pages f={f} /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`} style={{ filter: "saturate(1.25) brightness(1.12)" }}><Live f={f} /></svg>
    </div>
  );
}

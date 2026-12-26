"use client";

import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import { Answer, attrs, Page, T, type Frame } from "@/components/runway/Runway";
import { usePlayback } from "@/components/runway/usePlayback";
import { ASK, box, CARD, frame, IDEA, IDEA_MS, SKILL, SKILLS, STEP, VALUE, WAY, WAYS, WHY } from "./model";
import j from "@/components/journey/journey.module.css";
export { IDEA_LINGER_MS } from "./model";

const INK = "#2D1A00", LABEL = "#7A5B10", GOLD = "#E8C84A", EDGE = "#A67E1C", LINE = "#C4BCA8";
const at = (b: { x: number; y: number; w: number; h: number }) => box(b.x, b.y, b.w, b.h);

function Plain({ title }: { title?: string }) {
  return (
    <>
      <rect width="1280" height="800" fill="#D6DECC" />
      <rect width="1280" height="64" fill="#91A882" />
      <image href="/prototype/qylat/logo.webp" x="28" y="4" width="156" height="56" />
      {title && <T x={1190} y={42} size={24} w={600} anchor="end">{title}</T>}
    </>
  );
}

function Pages({ f }: { f: Frame }) {
  return (
    <>
      <g {...attrs(f, "i-1")}><Page title="Leap Calculator" /></g>
      <g {...attrs(f, "i-2")}><Plain /></g>
      <g {...attrs(f, "i-3")}><Plain title="Discover Your Idea" /></g>
      <g {...attrs(f, "i-4")}><Plain title="Discover Your Idea" /></g>
    </>
  );
}

/** The screen underneath still holds the calculator; its last months would show at the faded edge. */
const Edge = () => <rect x="1168" y="366" width="76" height="160" fill="#D6DECC" />;

function Live({ f }: { f: Frame }) {
  const k = (id: string) => attrs(f, id), [left, right] = WAY;
  return (
    <>
      <g {...k("i-1")}><Answer f={f} /></g>
      <g {...k("i-2")}>
        <Edge />
        <g {...k("i-ask")}><T x={640} y={214} size={84} w={600} anchor="middle">{ASK}</T></g>
        <g {...k("i-ways")}>
          <g {...k("i-way-off")}><path d={at(left)} fill="#fff" stroke={LINE} strokeWidth="2" /><T x={left.x + left.w / 2} y={left.y + 91} size={46} w={600} anchor="middle">{WAYS[0]}</T></g>
          <path fill={EDGE} {...k("i-way-side")} />
          <g {...k("i-way")}>
            <path d={at(right)} fill="#fff" stroke={LINE} strokeWidth="2" />
            <path d={at(right)} fill={GOLD} {...k("i-way-on")} />
            <T x={right.x + right.w / 2} y={right.y + 91} size={46} w={600} anchor="middle">{WAYS[1]}</T>
          </g>
        </g>
        <g {...k("i-value")}>
          <T x={640} y={548} size={28} c="#5A4C39" anchor="middle">One answer you can choose</T>
          <rect x="310" y="572" width="660" height="76" rx="38" fill="#fff" stroke="#8C906B" strokeWidth="2.5" />
          <T x={640} y={622} size={38} w={600} anchor="middle">{VALUE}</T>
        </g>
      </g>
      <g {...k("i-3")}>
        <Edge />
        <T x={640} y={186} size={46} w={600} anchor="middle">Your skills</T>
        {SKILLS.map((label, i) => (
          <g key={label} {...k(`i-skill-${i}-at`)}>
            <path fill={EDGE} {...k(`i-skill-${i}-side`)} />
            <g {...k(`i-skill-${i}`)}><path d={at(SKILL[i])} fill={GOLD} /><T x={640} y={SKILL[i].y + 71} size={48} w={600} anchor="middle">{label}</T></g>
          </g>
        ))}
      </g>
      <g {...k("i-4")}>
        <Edge />
        <g {...k("i-card-at")}>
          <path d={box(CARD.x + 52, CARD.y + 50, CARD.w, CARD.h)} fill="#26301D" {...k("i-shade")} />
          <path fill={EDGE} {...k("i-card-side")} />
          <g {...k("i-card")}>
            <path d={at(CARD)} fill="#FFFDF4" />
            <rect x={CARD.x + 8} y={CARD.y} width={CARD.w - 16} height="9" fill={GOLD} />
            <T x={CARD.x + 48} y={CARD.y + 58} size={30} w={600} c={LABEL}>{IDEA.kind}</T>
            {IDEA.title.map((line, i) => <T key={line} x={CARD.x + 46} y={CARD.y + 138 + i * 86} size={78} w={600}>{line}</T>)}
          </g>
        </g>
        <g {...k("i-why")}>
          <T x={132} y={456} size={30} w={700} c={LABEL}>Why it fits</T>
          {WHY.map((line, i) => <T key={line} x={132} y={504 + i * 50} size={43}>{line}</T>)}
        </g>
        <g {...k("i-step")}>
          <T x={132} y={616} size={30} w={700} c={LABEL}>First step</T>
          <T x={132} y={666} size={43}>{STEP}</T>
        </g>
      </g>
    </>
  );
}

/** At rest: the runway before the visit, the idea after it. Still versions show the idea. */
export function IdeaScreen({ done }: { done: boolean }) {
  const f = frame(done ? IDEA_MS : 0, 0), idea = frame(IDEA_MS, 0);
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Quit Your Life and Travel: after working out how long savings last, two skills lead to a business idea, AI Workflow Consultant for Small Businesses, with why it fits and a first step">
      <g className={j.moving}><Pages f={f} /><Live f={f} /></g>
      <g className={j.still}><Pages f={idea} /><Live f={idea} /></g>
    </svg>
  );
}

/** Runway, question, skills, idea. Once per visit. */
export function IdeaBreakout({ playing, onDone }: { playing: boolean; onDone: (done: boolean) => void }) {
  const root = usePlayback(frame, IDEA_MS, playing, onDone), f = frame(0, 0);
  return (
    <div ref={root} className={d.breakout} aria-hidden="true">
      <div className={a.sheet}><svg viewBox="0 0 1280 800"><Pages f={f} /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`} style={{ filter: "saturate(1.25) brightness(1.12)" }}><Live f={f} /></svg>
    </div>
  );
}

import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import { box, depth } from "@/components/automation/engine";
import { T } from "@/components/runway/Runway";
import { MATCHES, PROFILE } from "./demo";

// One still for approval: the answers that matter on the left, three simulated
// results on the right, one lifted forward with why it fits and a first step.

const INK = "#2D1A00", SOFT = "#5A4C39", LABEL = "#7A5B10", GOLD = "#E8C84A", EDGE = "#A67E1C", LINE = "#C4BCA8";
const [HERO, SECOND, THIRD] = MATCHES;
/** The match's own words, shortened to be read at a glance. */
const TITLE = ["Automation Rescue Service", "for Small Teams"];
const WHY = ["Fixing broken automations uses both skills.", "You like improving existing things, and the", "work can be done from anywhere."];
const STEP = ["Write a 1-page fix guide", "for one broken automation."];
if (TITLE.join(" ") !== HERO.title || STEP.join(" ") !== HERO.firstStep) throw new Error("The display no longer matches the demonstration result");

const CHIP = { x: 56, w: 344 };
const ANSWERS = [
  { y: 188, h: 58, lines: [PROFILE.hardSkills[0]] }, { y: 262, h: 58, lines: [PROFILE.hardSkills[1]] },
  { y: 388, h: 58, lines: [PROFILE.workStyle[3]] }, { y: 514, h: 92, lines: PROFILE.values[0].split(/ (?=independence)/) },
];
const CARD = { x: 474, y: 236, w: 692, h: 404 };
const BACK = [{ x: 506, y: 124, w: 670, h: 160, turn: -1.8, m: THIRD }, { x: 489, y: 178, w: 684, h: 160, turn: -0.9, m: SECOND }];

function Raised({ b, by, fill, children }: { b: { x: number; y: number; w: number; h: number }; by: number; fill: string; children?: React.ReactNode }) {
  const dx = by, dy = by * 0.79;
  return <><path d={depth(b.x, b.y, b.w, b.h, dx, dy)} fill={EDGE} /><g transform={`translate(${dx} ${dy})`}><path d={box(b.x, b.y, b.w, b.h)} fill={fill} />{children}</g></>;
}

function Page() {
  return (
    <>
      <rect width="1280" height="800" fill="#D6DECC" />
      <rect width="1280" height="64" fill="#91A882" />
      <image href="/prototype/qylat/logo.webp" x="28" y="4" width="156" height="56" />
      <T x={1190} y={42} size={25} w={600} anchor="end">Illustrative profile, simulated results</T>
      <path d={box(36, 86, 392, 596)} fill="#fff" stroke={LINE} strokeWidth="1.5" />
      <T x={56} y={128} size={32} w={600}>Sample answers</T>
      <T x={56} y={172} size={25} c={LABEL} w={600}>Skills</T>
      <T x={56} y={372} size={25} c={LABEL} w={600}>How you like to work</T>
      <T x={56} y={498} size={25} c={LABEL} w={600}>What matters most</T>
    </>
  );
}

function Front() {
  return (
    <>
      {BACK.map((b) => (
        <g key={b.m.title} transform={`rotate(${b.turn} ${b.x} ${b.y + b.h})`}>
          <path d={box(b.x + 5, b.y + 5, b.w, b.h)} fill="#26301D" opacity="0.14" />
          <path d={box(b.x, b.y, b.w, b.h)} fill="#FFFDF4" stroke={LINE} strokeWidth="1.5" />
          <T x={b.x + 24} y={b.y + 39} size={29} w={600} c={SOFT}>{b.m.title}</T>
        </g>
      ))}
      <path d={`${ANSWERS.map((c) => `M${CHIP.x + CHIP.w + 6} ${c.y + c.h / 2 + 7}H452`).join("")}M452 ${ANSWERS[0].y + 36}V${ANSWERS[3].y + 53}M452 420H486`} fill="none" stroke={EDGE} strokeWidth="5" strokeLinecap="round" />
      <path d={box(CARD.x + 42, CARD.y + 38, CARD.w, CARD.h)} fill="#26301D" opacity="0.2" />
      <Raised b={CARD} by={28} fill="#FFFDF4">
        <rect x={CARD.x + 8} y={CARD.y} width={CARD.w - 16} height="8" fill={GOLD} />
        {TITLE.map((line, i) => <T key={line} x={CARD.x + 27} y={CARD.y + 66 + i * 53} size={50} w={600}>{line}</T>)}
        <T x={CARD.x + 28} y={CARD.y + 166} size={26} w={700} c={LABEL}>Why you</T>
        {WHY.map((line, i) => <T key={line} x={CARD.x + 28} y={CARD.y + 202 + i * 36} size={31} c={INK}>{line}</T>)}
        <T x={CARD.x + 28} y={CARD.y + 318} size={26} w={700} c={LABEL}>First step</T>
        {STEP.map((line, i) => <T key={line} x={CARD.x + 28} y={CARD.y + 353 + i * 35} size={31} c={INK}>{line}</T>)}
      </Raised>
      {ANSWERS.map((c) => (
        <Raised key={c.lines[0]} b={{ ...CHIP, y: c.y, h: c.h }} by={8} fill={GOLD}>
          {c.lines.map((line, i) => <T key={line} x={CHIP.x + 18} y={c.y + 38 + i * 34} size={27} w={600}>{line}</T>)}
        </Raised>
      ))}
    </>
  );
}

export function ProfileScreen() {
  return <svg viewBox="0 0 1280 800" role="img" aria-label={`Quit Your Life and Travel, illustrative example: four assessment answers lead to three simulated ideas, and ${HERO.title} comes forward with why it fits and a first step`}><Page /><Front /></svg>;
}
export function ProfileBreakout() {
  return (
    <div className={d.breakout} aria-hidden="true">
      <div className={a.sheet}><svg viewBox="0 0 1280 800"><Page /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`} style={{ filter: "saturate(1.25) brightness(1.12)" }}><Front /></svg>
    </div>
  );
}

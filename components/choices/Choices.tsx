"use client";

import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import j from "@/components/journey/journey.module.css";
import { Card } from "@/components/questions/Questions";
import { AS_IS, ON_SCREEN, Say, Shell, V } from "@/components/quizwalk/QuizWalk";
import { attrs, type Frame } from "@/components/runway/Runway";
import { usePlayback } from "@/components/runway/usePlayback";
import { ARRIVE, ASKS, CALC_BTN, CELLS, CHOICES_MS, frame, HOURS, IDEA_BTN, MONTHLY, MONTHS, PILL_H, SAVED, SKILLS } from "./model";
export { CHOICES_LINGER_MS } from "./model";

const INK = V("#2D1A00"), QUIET = V("#7d8478"), LEAF = V("#5e7a4e"), SLATE = V("#6b707a"), GOLD = V("#e8c84a"), TRACK = V("#ebf0e6"), SAGE = V("#91a882");
const usd = (v: number) => `$${v.toLocaleString("en-US")}`;
type Box = { x: number; y: number; w: number; h: number };

const Btn = ({ b, fill, children }: { b: Box; fill: string; children: string }) => (
  <><rect x={b.x} y={b.y} width={b.w} height={b.h} rx="14" fill={fill} stroke={INK} strokeWidth="2" /><Say x={b.x + 26} y={b.y + 46} size={32} w={600} c={INK}>{children}</Say></>
);
const Pill = ({ o, on }: { o: { label: string; x: number; y: number; w: number }; on?: boolean }) => (
  <><rect x={o.x} y={o.y} width={o.w} height={PILL_H} rx={PILL_H / 2} fill={on ? GOLD : V("#fff")} stroke={on ? INK : V("#d8d6d3")} strokeWidth="2" /><Say x={o.x + o.w / 2} y={o.y + 46} size={38} w={on ? 600 : 500} c={INK} anchor="middle">{o.label}</Say></>
);

function Story({ f }: { f: Frame }) {
  const k = (id: string) => attrs(f, id);
  return (
    <>
      <rect x="48" width="4" rx="2" fill={V("#c9a030")} {...k("c-mark")} />
      {ASKS.map((q, i) => (
        <g key={q.lines[0]}>
          <g {...k(`c-q-${i}`)}>
            {(["gray", "dark"] as const).map((tone) => <g key={tone} {...k(`c-${tone}-${i}`)}>{q.lines.map((line, l) => <Say key={line} x={0} y={l * 68} size={70} serif c={tone === "dark" ? INK : QUIET}>{line}</Say>)}</g>)}
          </g>
          {q.answer && <g {...k(`c-told-${i}`)}><Say x={0} y={0} size={30} w={600} c={LEAF}>{q.answer}</Say></g>}
        </g>
      ))}

      <g {...k("c-one")}>
        <Card x={620} y={96} w={554} h={552} front>
          <Say x={658} y={150} size={26} w={600} c={LEAF}>WHAT&apos;S STOPPING YOU</Say>
          <g {...k("c-one-said")}>
            <g {...k("c-said-0")}><Say x={658} y={222} size={31} c={SLATE}>Income that survives the move</Say><Say x={656} y={282} size={58} serif c={INK}>None of it</Say></g>
            <g {...k("c-said-1")}><Say x={658} y={372} size={31} c={SLATE}>What life there would cost</Say><Say x={656} y={432} size={58} serif c={INK}>I have not looked</Say></g>
            <g {...k("c-said-2")}><Say x={658} y={536} size={36} w={600} c={LEAF}>+ 14 more answers</Say></g>
          </g>
          <g {...k("c-result")}>
            <Say x={658} y={204} size={30} c={SLATE}>Of 16 answers, money</Say><Say x={658} y={242} size={30} c={SLATE}>scored lowest.</Say>
            <Say x={656} y={322} size={72} serif c={INK}>You&apos;re a</Say><Say x={656} y={392} size={72} serif c={INK}>Runway Builder</Say>
          </g>
          <g {...k("c-buttons")}>
            <Btn b={IDEA_BTN} fill={V("#fff")}>Discover Your Idea</Btn>
            <Btn b={CALC_BTN} fill={V("#fff")}>Open the Leap Calculator</Btn>
            <g {...k("c-idea-on")}><Btn b={IDEA_BTN} fill={GOLD}>Discover Your Idea</Btn></g>
            <g {...k("c-calc-on")}><Btn b={CALC_BTN} fill={GOLD}>Open the Leap Calculator</Btn></g>
            <g {...k("c-calc-done")}><Btn b={CALC_BTN} fill={TRACK}>Open the Leap Calculator</Btn><path d="M1096 575l9 10 17 -21" fill="none" stroke={LEAF} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>
          </g>
        </Card>
      </g>

      <g {...k("c-two")}>
        <Card x={620} y={110} w={554} h={500} front>
          <Say x={658} y={166} size={26} w={600} c={LEAF}>LEAP CALCULATOR</Say>
          <g {...k("c-two-said")}>
            {[[usd(SAVED), "saved"], [usd(ARRIVE), "to arrive"], [usd(MONTHLY), "a month"]].map(([v, label], i) => (
              <g key={label} {...k(`c-figure-${i}`)}><Say x={656} y={270 + i * 108} size={64} w={600} c={INK}>{v}</Say><Say x={934} y={268 + i * 108} size={38} c={SLATE}>{label}</Say></g>
            ))}
          </g>
          <g {...k("c-worked")}>
            <Say x={658} y={214} size={30} c={SLATE}>{`${usd(SAVED)} less ${usd(ARRIVE)} to arrive,`}</Say><Say x={658} y={252} size={30} c={SLATE}>{`then ${usd(MONTHLY)} a month`}</Say>
            {Array.from({ length: CELLS }, (_, i) => {
              const x = 658 + (i % 12) * 40.5, y = 454 + Math.floor(i / 12) * 58;
              return <g key={i}><rect x={x} y={y} width="33" height="46" rx="8" fill={TRACK} />{i < MONTHS && <rect x={x} y={y} width="33" height="46" rx="8" fill={SAGE} {...k(`c-m-${i}`)} />}</g>;
            })}
          </g>
          <g {...k("c-eleven")}><Say x={652} y={410} size={160} w={600} c={INK}>{String(MONTHS)}</Say><Say x={840} y={410} size={76} serif c={INK}>months</Say></g>
        </Card>
      </g>

      <g {...k("c-three")}>
        <Card x={620} y={96} w={554} h={530} front>
          <Say x={658} y={150} size={26} w={600} c={LEAF}>DISCOVER YOUR IDEA</Say>
          <Say x={658} y={196} size={31} c={SLATE}>Skills</Say>
          <Say x={658} y={430} size={31} c={SLATE}>Hours available per week</Say>
          {[...SKILLS, ...HOURS].map((o) => <Pill key={o.label} o={o} />)}
          {[...SKILLS, HOURS[2]].map((o, i) => <g key={o.label} {...k(`c-pick-${i}`)}><Pill o={o} on /></g>)}
        </Card>
      </g>

      <g {...k("c-match")}>
        <Card x={560} y={90} w={616} h={590} front>
          <Say x={598} y={137} size={30} w={600} c={LEAF}>AI tools + IT support</Say>
          <Say x={596} y={214} size={74} serif c={INK}>AI Workflow</Say><Say x={596} y={282} size={74} serif c={INK}>Consultant</Say>
          <Say x={598} y={328} size={34} c={SLATE}>for Small Businesses</Say>
          <g {...k("c-why")}>
            <Say x={598} y={392} size={28} w={700} c={LEAF}>Why it fits</Say>
            {["You can both design the", "workflow and troubleshoot", "when it breaks."].map((line, i) => <Say key={line} x={598} y={434 + i * 42} size={37} c={INK}>{line}</Say>)}
          </g>
          <g {...k("c-step")}>
            <Say x={598} y={572} size={28} w={700} c={LEAF}>First step</Say>
            {["Pick 1 real workflow you", "can automate today."].map((line, i) => <Say key={line} x={598} y={614 + i * 42} size={37} w={600} c={INK}>{line}</Say>)}
          </g>
        </Card>
      </g>
      <g {...k("c-cursor")}><path d="M0 0L0 46L11 36L19 54L28 50L20 33L35 32Z" fill={V("#fff")} stroke={V("#1D2430")} strokeWidth="3" strokeLinejoin="round" /></g>
    </>
  );
}

/** At rest: the first question before the visit, the match after it. Still versions show the match. */
export function ChoicesScreen({ done }: { done: boolean }) {
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Quit Your Life and Travel, an example visitor. Sixteen answers lead to a result, Runway Builder, with two choices. The Leap Calculator shows savings lasting 11 months. Back at the two choices, Discover Your Idea leads to a match, AI Workflow Consultant for Small Businesses, with why it fits and a first step">
      <g style={ON_SCREEN}>
        <Shell note="Example visitor" size={34} />
        <g className={j.moving}><Story f={frame(done ? CHOICES_MS : 0, 0)} /></g>
        <g className={j.still}><Story f={frame(CHOICES_MS, 0)} /></g>
      </g>
    </svg>
  );
}

/** The screen at one moment of the story, for the full-screen view. */
export const ChoicesAt = ({ t }: { t: number }) => (
  <svg viewBox="0 0 1280 800" aria-hidden="true"><g style={ON_SCREEN}><Shell note="Example visitor" size={34} /><Story f={frame(t, 0)} /></g></svg>
);

/** Answers, a result with two choices, then each choice in turn. Once per visit. */
export function ChoicesBreakout({ playing, onDone }: { playing: boolean; onDone: (done: boolean) => void }) {
  const root = usePlayback(frame, CHOICES_MS, playing, onDone);
  return (
    <div ref={root} className={d.breakout} style={AS_IS} aria-hidden="true">
      <div className={a.sheet} style={{ filter: "none" }}><svg viewBox="0 0 1280 800"><Shell note="Example visitor" size={34} /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`}><Story f={frame(0, 0)} /></svg>
    </div>
  );
}

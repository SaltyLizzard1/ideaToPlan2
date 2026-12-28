"use client";

import type { ReactNode } from "react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import a from "@/components/automation/automation.module.css";
import j from "@/components/journey/journey.module.css";
import { AS_IS, ON_SCREEN, Say, Shell, V } from "@/components/quizwalk/QuizWalk";
import { attrs, type Frame } from "@/components/runway/Runway";
import { usePlayback } from "@/components/runway/usePlayback";
import { ASK_MS, ASKS, BAR_W, BARS, CELLS, frame, MONTHS } from "./model";
export { ASK_LINGER_MS } from "./model";

const INK = V("#2D1A00"), QUIET = V("#7d8478"), LEAF = V("#5e7a4e"), GOLD = V("#c9a030"), SHADE = V("#2c3340"), SLATE = V("#6b707a");

export function Card({ x, y, w, h, front, children }: { x: number; y: number; w: number; h: number; front?: boolean; children: ReactNode }) {
  const lift = front ? 18 : 7;
  return (
    <>
      <rect x={x - 6} y={y + lift * 0.4} width={w + 14} height={h + lift} rx="28" fill={SHADE} opacity={front ? 0.07 : 0.04} />
      <rect x={x + 2} y={y + lift * 0.5} width={w} height={h + lift * 0.35} rx="24" fill={SHADE} opacity={front ? 0.1 : 0.06} />
      <rect x={x} y={y} width={w} height={h} rx="22" fill={V("#fffefb")} stroke={V("#ddd8d0")} strokeWidth="1.5" />
      {children}
    </>
  );
}

function Story({ f }: { f: Frame }) {
  const k = (id: string) => attrs(f, id);
  return (
    <>
      <rect x="48" width="4" rx="2" fill={GOLD} {...k("a-mark")} />
      {ASKS.map((q, i) => (
        <g key={q.lines[0]}>
          <g {...k(`a-q-${i}`)}>
            {(["gray", "dark"] as const).map((tone) => (
              <g key={tone} {...k(`a-${tone}-${i}`)}>{q.lines.map((line, l) => <Say key={line} x={0} y={l * 68} size={70} serif c={tone === "dark" ? INK : QUIET}>{line}</Say>)}</g>
            ))}
          </g>
          {q.answer && <g {...k(`a-told-${i}`)}><Say x={0} y={0} size={29} w={600} c={LEAF}>{q.answer}</Say></g>}
          <g {...k(`a-link-${i}`)}><Say x={0} y={0} size={28} w={600} c={INK}>See how it works</Say><path d="M244 -20L260 -9L244 2Z" fill={INK} /></g>
        </g>
      ))}

      <g {...k("a-one")}>
        <Card x={620} y={126} w={554} h={500} front>
          <Say x={658} y={184} size={26} w={600} c={LEAF}>WHAT&apos;S STOPPING YOU</Say>
          <g {...k("a-one-title")}><Say x={656} y={262} size={72} serif c={INK}>Money is</Say><Say x={656} y={330} size={72} serif c={INK}>in the way</Say></g>
          {BARS.map((r, i) => {
            const y = 392 + i * 56, main = r.id === "runway";
            return (
              <g key={r.id}>
                <Say x={658} y={y + 20} size={27} w={main ? 700 : 500} c={main ? INK : SLATE}>{r.label}</Say>
                <rect x="826" y={y} width={BAR_W - 20} height="22" rx="11" fill={V("#ebf0e6")} />
                <rect x="826" y={y} height="22" rx="11" fill={main ? V("#e8c84a") : V("#91a882")} {...k(`a-bar-${r.id}`)} />
              </g>
            );
          })}
        </Card>
      </g>

      <g {...k("a-two")}>
        <Card x={620} y={150} w={554} h={440} front>
          <Say x={658} y={208} size={26} w={600} c={LEAF}>LEAP CALCULATOR</Say>
          <g {...k("a-two-title")}>{/* The heading font draws 11 like the Roman numeral II. */}<Say x={652} y={374} size={168} w={600} c={INK}>11</Say><Say x={848} y={374} size={72} serif c={INK}>months</Say></g>
          {Array.from({ length: CELLS }, (_, i) => {
            const x = 658 + (i % 12) * 40.5, y = 432 + Math.floor(i / 12) * 56;
            return <g key={i}><rect x={x} y={y} width="33" height="44" rx="8" fill={V("#ebf0e6")} />{i < MONTHS && <rect x={x} y={y} width="33" height="44" rx="8" fill={V("#91a882")} {...k(`a-m-${i}`)} />}</g>;
          })}
        </Card>
      </g>

      <g {...k("a-three")}>
        <g {...k("a-up")}>
          <Card x={650} y={98} w={516} h={200}><Say x={684} y={142} size={24} w={600} c={LEAF}>REMOTE JOB</Say><Say x={683} y={192} size={39} serif c={INK}>Customer Success Manager</Say></Card>
        </g>
        <g {...k("a-down")}>
          <Card x={650} y={478} w={516} h={196}><Say x={684} y={574} size={24} w={600} c={LEAF}>BUSINESS</Say><Say x={683} y={624} size={50} serif c={INK}>AI Tools Educator</Say></Card>
        </g>
        <g {...k("a-front")}>
          <Card x={590} y={224} w={584} h={296} front>
            <Say x={628} y={284} size={26} w={600} c={LEAF}>FREELANCE</Say>
            <Say x={626} y={358} size={74} serif c={INK}>AI Workflow</Say><Say x={626} y={426} size={74} serif c={INK}>Consultant</Say>
            <Say x={628} y={478} size={31} c={SLATE}>for Small Businesses</Say>
          </Card>
        </g>
      </g>
    </>
  );
}

/** At rest: the first question before the visit, the matches after it. Still versions show the matches. */
export function QuestionsScreen({ done }: { done: boolean }) {
  return (
    <svg viewBox="0 0 1280 800" role="img" aria-label="Quit Your Life and Travel, an example visitor. Am I ready to go? Money is in the way. How long will my money last? 11 months. How will I support myself? Three matches: AI Workflow Consultant, Customer Success Manager and AI Tools Educator">
      <g style={ON_SCREEN}>
        <Shell note="Example visitor" />
        <g className={j.moving}><Story f={frame(done ? ASK_MS : 0, 0)} /></g>
        <g className={j.still}><Story f={frame(ASK_MS, 0)} /></g>
      </g>
    </svg>
  );
}

/** Three questions, three answers. Once per visit. */
export function QuestionsBreakout({ playing, onDone }: { playing: boolean; onDone: (done: boolean) => void }) {
  const root = usePlayback(frame, ASK_MS, playing, onDone);
  return (
    <div ref={root} className={d.breakout} style={AS_IS} aria-hidden="true">
      <div className={a.sheet} style={{ filter: "none" }}><svg viewBox="0 0 1280 800"><Shell note="Example visitor" /></svg></div>
      <svg viewBox="0 0 1280 700" className={`${a.live} ${a.whole}`}><Story f={frame(0, 0)} /></svg>
    </div>
  );
}

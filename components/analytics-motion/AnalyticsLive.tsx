"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import d from "@/components/exhibit3d/exhibit3d.module.css";
import m from "./motion.module.css";
import { AnalyticsScreenRefined } from "@/components/carousel-refined/AnalyticsRefined";
import { PLATFORMS, screenTone, tone } from "@/components/carousel-refined/analyticsData";
import { barPainter, Bars } from "./bars";
import { Breakdown, BreakdownGround, followBars, NavIcons, Ring, RING, RingCentre, ShareGround, SharePercents } from "./dashboard";
import { BASE, FULL, heightsOf, linePath, people, PEOPLE, PITCH, RISE, snapshot, STUDIES, totalY, weekMid, weekX, type Variant } from "./sequence";

type V = CSSProperties & Record<`--${string}`, string | number>;
const FONT = "Outfit Variable, Sora Variable, Inter, system-ui, sans-serif";
const WEEKS = [0, 1, 2, 3, 4];
const BARS = WEEKS.flatMap((w) => PLATFORMS.map((_, p) => ({ w, p })));
const sumsOf = (k: number) => WEEKS.map((w) => PLATFORMS.reduce((a, _, p) => a + snapshot(k, w, p), 0));

const Text = ({ x, y, size = 13, o = 0.6, w = 500, c = "#F4F5F7", anchor, children }: { x: number; y: number; size?: number; o?: number; w?: number; c?: string; anchor?: "middle" | "end"; children: string }) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={size} fontWeight={w} fill={c} fillOpacity={o} textAnchor={anchor}>{children}</text>
);

/** Panel, scale and labels: everything in the chart that never moves. */
function Ground() {
  return (
    <g>
      <rect x="284" y="110" width="640" height="330" rx="14" fill="#0E1D35" stroke="#F4F5F7" strokeOpacity="0.06" />
      <Text x={304} y={142} size={16} o={0.92} w={600}>Audience by platform</Text>
      <Text x={304} y={164} size={13} o={0.6}>Weekly total and platforms</Text>
      <Text x={904} y={142} size={14} o={0.95} c="#E8D3A3" anchor="end">Synthetic demonstration data</Text>
      {[0, 50, 100].map((v) => (
        <g key={v}>
          <line x1="322" x2="904" y1={BASE - v * RISE} y2={BASE - v * RISE} stroke="#F4F5F7" strokeOpacity={v ? 0.07 : 0.18} />
          <Text x={316} y={BASE - v * RISE + 4} size={11} o={0.5} anchor="end">{(v * PEOPLE).toLocaleString("en-US")}</Text>
        </g>
      ))}
      {WEEKS.map((w) => <Text key={w} x={weekMid(w)} y={BASE + 23} anchor="middle">{`Week ${w + 1}`}</Text>)}
    </g>
  );
}

/** Weekly totals. The label is the total of the latest week, as drawn. */
function Line({ k }: { k: number }) {
  const sums = sumsOf(k);
  return (
    <g>
      <path data-line d={linePath(sums)} fill="none" stroke="#DCE8F4" strokeOpacity="0.88" strokeWidth="2.5" strokeLinecap="round" />
      {WEEKS.map((w) => <circle key={w} data-node cx={weekMid(w)} cy={totalY(sums[w])} r={w === 4 ? 4.5 : 3} fill="#DCE8F4" />)}
      <g data-total transform={`translate(${weekMid(4)} ${totalY(sums[4]).toFixed(1)})`}>
        <text x="11" y="5" fontFamily={FONT} fontSize="16" fontWeight="600" fill="#F4F5F7" style={{ fontVariantNumeric: "tabular-nums" }}>{people(sums[4])}</text>
      </g>
    </g>
  );
}

/** The screen at rest, showing one snapshot. */
export function LiveScreen({ k, variant }: { k: number; variant: Variant }) {
  const { barW, whole } = STUDIES[variant];
  const h = heightsOf(k);
  const rest = whole ? {
    nav: <NavIcons />,
    share: <><ShareGround /><SharePercents h={h} /><Ring h={h} /><RingCentre h={h} /></>,
    breakdown: <><BreakdownGround /><Breakdown h={h} /></>,
  } : {};
  return (
    <AnalyticsScreenRefined set={0} {...rest} chart={
      <g>
        <Ground />
        <Line k={k} />
        {whole ? <Bars h={h} wide={barW} /> : BARS.map(({ w, p }) => { const h = snapshot(k, w, p) * RISE; return <rect key={`${w}-${p}`} x={weekX(w) + p * PITCH} y={BASE - h} width={barW} height={h} fill={`url(#rfBar${p})`} />; })}
      </g>
    } />
  );
}

/** Without autoplay the data moves for this long, then rests. */
const ONCE_MS = 4800;
/** Autoplay goes back slowly, so the data can coast to a stop; a click needs it sooner. */
const COAST_MS = 980;
const QUICK_MS = 480;

/**
 * Two separate movements. The rise out of the screen follows --bo, set by the
 * carousel. The data moves on its own clock, which starts once the bars are out
 * and settles on a whole snapshot as they go back, so the flat chart underneath
 * matches exactly when they land.
 */
export function LiveBreakout({ k, variant, playing, onSettle }: { k: number; variant: Variant; playing: boolean; onSettle: (k: number) => void }) {
  const study = STUDIES[variant];
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ playing, onSettle });
  live.current = { playing, onSettle };
  const start = useRef(k);

  useEffect(() => {
    const el = root.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const bars = [...el.querySelectorAll<HTMLElement>("div[data-bar]")];
    const line = el.querySelector("[data-line]")!;
    const nodes = [...el.querySelectorAll("[data-node]")];
    const total = el.querySelector("[data-total]")!;
    const label = total.firstElementChild!;
    const heights = BARS.map(({ w, p }) => snapshot(start.current, w, p));
    let from = start.current, clock = -1, lastBo = 0, printed = "", landed = start.current;
    let settle: { t: number; ms: number; to: number; h: number[]; z: number[] } | null = null;
    let done = false, wasPlaying = live.current.playing;
    const once = !wasPlaying;
    const swell = BARS.map(() => 0);
    const follow = study.whole ? followBars(el) : null;
    const draw = study.whole ? barPainter(el, study.barW) : null;

    const paint = () => {
      const sums = [0, 0, 0, 0, 0];
      BARS.forEach(({ w }, i) => {
        sums[w] += heights[i];
        if (!draw) bars[i].style.transform = `scale3d(1, ${(heights[i] / FULL).toFixed(4)}, ${(1 + (swell[i] * study.swell) / study.depth).toFixed(4)})`;
      });
      line.setAttribute("d", linePath(sums));
      nodes.forEach((n, w) => n.setAttribute("cy", totalY(sums[w]).toFixed(1)));
      total.setAttribute("transform", `translate(${weekMid(4)} ${totalY(sums[4]).toFixed(1)})`);
      if (follow) return follow(heights, landed);
      const text = people(sums[4]);
      if (text !== printed) label.textContent = printed = text;
    };
    const land = () => {
      const to = study.restAt(Math.max(0, clock), from);
      settle = { t: 0, ms: live.current.playing ? COAST_MS : QUICK_MS, to, h: [...heights], z: [...swell] };
      live.current.onSettle(((to % 8) + 8) % 8);
    };

    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      step(now);
      draw?.(heights, swell, lastBo);
    };
    const step = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      const bo = Number(box.style.getPropertyValue("--bo")) || 0;
      const falling = bo < lastBo - 0.0005;
      lastBo = bo;
      const stopped = wasPlaying && !live.current.playing; // the pause button
      wasPlaying = live.current.playing;

      if (settle) {
        settle.t += dt;
        const x = Math.min(1, settle.t / settle.ms), e = 1 - (1 - x) ** 3;
        BARS.forEach(({ w, p }, i) => {
          heights[i] = settle!.h[i] + (snapshot(settle!.to, w, p) - settle!.h[i]) * e;
          swell[i] = settle!.z[i] * (1 - e);
        });
        if (e > 0.98) landed = settle.to; // as the eye sees the bars stop
        paint();
        if (x === 1) { from = settle.to; settle = null; clock = -1; done = true; }
        return;
      }
      // Autoplay resumed while still raised: carry on from here.
      if (done && live.current.playing && !falling && bo > 0.97) done = false;
      if (done) return;
      if (clock < 0) {
        if (bo > 0.97 && !falling) clock = 0;
        else return;
      }
      clock += dt;
      if (falling || stopped || (once && !live.current.playing && clock > ONCE_MS)) return land();
      BARS.forEach(({ w, p }, i) => { [heights[i], swell[i]] = study.at(clock, from, w, p); });
      if (study.landed) landed = study.landed(clock, from);
      paint();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [study]);

  // Drawn once at the snapshot it starts from; the loop above owns it afterwards.
  const k0 = start.current;
  const h0 = heightsOf(k0);
  return (
    <div ref={root} className={d.breakout} aria-hidden="true">
      {study.whole
        // The still parts of the whole screen again, sharp: text painted in the tilted screen comes out soft.
        ? <div className={`${m.layer} ${m.sheet} ${m.covers}`}><AnalyticsScreenRefined set={0} nav={<NavIcons />} chart={<Ground />} share={<ShareGround />} breakdown={<BreakdownGround />} /></div>
        : <svg viewBox="0 0 1280 800" className={`${m.layer} ${m.ground}`}><Ground /></svg>}
      {study.whole && (
        <>
          <svg viewBox="1064 312 80 118" className={`${m.layer} ${m.percents}`}><SharePercents h={h0} /></svg>
          <svg viewBox="700 512 212 194" className={`${m.layer} ${m.breakdown}`}><Breakdown h={h0} ink={screenTone} /></svg>
          {/* The donut stays in the screen: only its segments change size. */}
          <div className={m.donut} style={{ left: `${(RING.x - 70) / 12.8}%`, top: `${(RING.y - 70) / 8}%`, width: `${140 / 12.8}%`, height: `${140 / 8}%` }}>
            <svg viewBox={`${RING.x - 70} ${RING.y - 70} 140 140`} className={m.donutTop}><Ring h={h0} ink={screenTone} /><RingCentre h={h0} /></svg>
          </div>
        </>
      )}
      <svg viewBox="284 148 640 116" className={`${m.layer} ${m.line} ${study.whole ? m.fine : ""}`} preserveAspectRatio="none"><Line k={k0} /></svg>
      {study.whole && <svg viewBox="310 222 620 196" className={`${m.layer} ${m.bars}`}><Bars h={h0} wide={study.barW} raised /></svg>}
      {!study.whole && BARS.map(({ w, p }) => {
        const c = screenTone(PLATFORMS[p].color);
        return (
          <div key={`${w}-${p}`} data-bar className={`${d.col} ${m.bar}`} style={{
            left: `${(weekX(w) + p * PITCH) / 12.8}%`, top: `${(BASE - FULL * RISE) / 8}%`, width: `${study.barW / 12.8}%`, height: `${(FULL * RISE) / 8}%`,
            transform: `scale3d(1, ${(snapshot(k0, w, p) / FULL).toFixed(4)}, 1)`,
            "--dz": `calc(var(--u) * var(--deep, 1) * ${study.depth}px)`, "--bk": `clamp(0, calc(var(--bo) * 1.5 - ${(w * 0.105 + p * 0.02).toFixed(3)}), 1)`,
          } as V}>
            <span className={m.contact} />
            <span className={d.colLeft} style={{ width: "calc(var(--dz) + 1.4px)", background: `linear-gradient(90deg, ${tone(c, -0.6)}, ${tone(c, -0.38)})` }} />
            <span className={d.colTop} style={{ height: "calc(var(--dz) + 1.4px)", background: `linear-gradient(180deg, ${tone(c, 0.1)}, ${tone(c, 0.45)})` }} />
            <span className={m.cap} style={{ background: `linear-gradient(180deg, ${c}, ${screenTone(tone(PLATFORMS[p].color, -0.3))})` }} />
          </div>
        );
      })}
    </div>
  );
}

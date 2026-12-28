"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import OptimizedCarousel, { type Kit, type Steady } from "@/components/carousel-optimized/OptimizedCarousel";
import { AnalyticsBreakoutRefined, AnalyticsScreenRefined } from "./AnalyticsRefined";
import { SETS } from "./analyticsData";
import MediaBreakoutRefined from "./MediaBreakoutRefined";
import PlanningBreakoutRefined from "./PlanningBreakoutRefined";
import QylatBreakoutRefined from "./QylatBreakoutRefined";

/** Still for a moment after the bars are out, then one data refresh. */
const REFRESH_AFTER_MS = 2100;

function AnalyticsOut({ run, set, onRefresh }: { run: boolean; set: number; onRefresh: () => void }) {
  useEffect(() => {
    if (!run) return;
    const t = setTimeout(onRefresh, REFRESH_AFTER_MS);
    return () => clearTimeout(t);
  }, [run, onRefresh]);
  return <AnalyticsBreakoutRefined set={set} />;
}

/** The optimized carousel with the refined demonstrations. The engine is shared and unchanged. */
type Demo = { screen: ReactNode; breakout: (run: boolean, playing: boolean) => ReactNode; linger?: number; copy?: { title: string; value: string; evidence: string } };

export default function RefinedCarousel({ analytics, n8n, qylat, steady, copy }: { analytics?: Demo; n8n?: Demo; qylat?: Demo; steady?: Steady; copy?: Kit["copy"] } = {}) {
  const [set, setSet] = useState(0);
  const refresh = useMemo(() => () => setSet((n) => (n + 1) % SETS.length), []);
  const kit = useMemo<Kit>(() => ({
    screens: { analytics: analytics?.screen ?? <AnalyticsScreenRefined set={set} />, ...(n8n ? { n8n: n8n.screen } : {}), ...(qylat ? { qylat: qylat.screen } : {}) },
    breakouts: { analytics: analytics?.breakout ?? ((run) => <AnalyticsOut run={run} set={set} onRefresh={refresh} />),
      ...(n8n ? { n8n: n8n.breakout } : {}),
      media: () => <MediaBreakoutRefined />, planning: () => <PlanningBreakoutRefined />, qylat: qylat?.breakout ?? (() => <QylatBreakoutRefined />) },
    linger: { ...(n8n?.linger ? { n8n: n8n.linger } : {}), ...(qylat?.linger ? { qylat: qylat.linger } : {}) },
    ...(copy ? { copy } : qylat?.copy ? { copy: { qylat: qylat.copy } } : {}),
  }), [set, refresh, analytics, n8n, qylat, copy]);
  return <OptimizedCarousel kit={kit} steady={steady} />;
}

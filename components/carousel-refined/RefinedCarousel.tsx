"use client";

import { useEffect, useMemo, useState } from "react";
import OptimizedCarousel, { type Kit } from "@/components/carousel-optimized/OptimizedCarousel";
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
export default function RefinedCarousel() {
  const [set, setSet] = useState(0);
  const refresh = useMemo(() => () => setSet((n) => (n + 1) % SETS.length), []);
  const kit = useMemo<Kit>(() => ({
    screens: { analytics: <AnalyticsScreenRefined set={set} /> },
    breakouts: { analytics: (run) => <AnalyticsOut run={run} set={set} onRefresh={refresh} />,
      media: () => <MediaBreakoutRefined />, planning: () => <PlanningBreakoutRefined />, qylat: () => <QylatBreakoutRefined /> },
  }), [set, refresh]);
  return <OptimizedCarousel kit={kit} />;
}

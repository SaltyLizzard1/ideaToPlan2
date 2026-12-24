"use client";

import { useState } from "react";
import { LiveBreakout, LiveScreen } from "@/components/analytics-motion/AnalyticsLive";
import { AUTOMATION_LINGER_MS, AutomationBreakout, AutomationScreen } from "@/components/automation/Automation";
import { PLATFORM_LINGER_MS, PlatformBreakout, PlatformScreen } from "@/components/platform/Platform";
import RefinedCarousel from "./RefinedCarousel";

/** The hero with every signature motion built so far. */
export default function HeroCarousel() {
  const [k, setK] = useState(0);
  const [done, setDone] = useState(true);
  return (
    <RefinedCarousel
      analytics={{ screen: <LiveScreen k={k} variant="live" />, breakout: (_run, playing) => <LiveBreakout k={k} variant="live" playing={playing} onSettle={setK} /> }}
      n8n={{ screen: <AutomationScreen done={done} />, breakout: (_run, playing) => <AutomationBreakout playing={playing} onDone={setDone} />, linger: AUTOMATION_LINGER_MS }}
      qylat={{ screen: <PlatformScreen />, breakout: (_run, playing) => <PlatformBreakout playing={playing} />, linger: PLATFORM_LINGER_MS }}
    />
  );
}

"use client";

import { useEffect, useState } from "react";
import Bench from "@/components/analytics-lab/Bench";
import RefinedCarousel from "@/components/carousel-refined/RefinedCarousel";
import type { Variant } from "./sequence";
import { LiveBreakout, LiveScreen } from "./AnalyticsLive";

/** The refined carousel with one motion study on the Analytics display. Nothing else differs. */
export function MotionCarousel({ variant }: { variant: Variant }) {
  const [k, setK] = useState(0);
  return <RefinedCarousel analytics={{ screen: <LiveScreen k={k} variant={variant} />, breakout: (_run, playing) => <LiveBreakout k={k} variant={variant} playing={playing} onSettle={setK} /> }} />;
}

export default function CarouselWithMotion({ variant }: { variant: Variant }) {
  const [bench, setBench] = useState(false);
  useEffect(() => {
    requestAnimationFrame(() => performance.mark("lab-ready"));
    setBench(new URLSearchParams(window.location.search).get("bench") !== null);
  }, []);
  return (
    <>
      <MotionCarousel variant={variant} />
      {bench && <Bench id={`carousel-motion-${variant}`} />}
    </>
  );
}

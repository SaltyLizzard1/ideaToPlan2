"use client";

import { useEffect, useState } from "react";
import Bench from "@/components/analytics-lab/Bench";
import OptimizedCarousel from "./OptimizedCarousel";

/** The optimized carousel, plus the recorder when the page is opened by the benchmark. */
export default function CarouselForReview() {
  const [bench, setBench] = useState<string | null>(null);
  useEffect(() => {
    requestAnimationFrame(() => performance.mark("lab-ready"));
    const q = new URLSearchParams(window.location.search);
    if (q.get("bench") !== null) setBench(q.get("fx") === "lite" ? "carousel-lite" : "carousel-optimized");
  }, []);
  return <><OptimizedCarousel />{bench && <Bench id={bench} />}</>;
}

"use client";

import { useEffect, useState } from "react";
import Bench from "@/components/analytics-lab/Bench";
import HeroCarousel from "./HeroCarousel";

/** The refined carousel with each display's signature motion, plus the recorder when the page is opened by the benchmark. */
export default function CarouselForReview() {
  const [bench, setBench] = useState<string | null>(null);
  useEffect(() => {
    requestAnimationFrame(() => performance.mark("lab-ready"));
    const q = new URLSearchParams(window.location.search);
    if (q.get("bench") !== null) setBench(q.get("fx") === "lite" ? "carousel-refined-lite" : "carousel-refined");
  }, []);
  return <><HeroCarousel />{bench && <Bench id={bench} />}</>;
}

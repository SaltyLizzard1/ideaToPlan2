"use client";

import { useEffect, useState } from "react";
import Exhibit3D from "@/components/exhibit3d/Exhibit3D";
import Bench from "./Bench";

/** The untouched five-display carousel, measured by the same recorder. */
export default function CarouselReference() {
  const [bench, setBench] = useState(false);
  useEffect(() => {
    requestAnimationFrame(() => performance.mark("lab-ready"));
    setBench(new URLSearchParams(window.location.search).get("bench") !== null);
  }, []);
  return <><Exhibit3D />{bench && <Bench id="carousel" />}</>;
}

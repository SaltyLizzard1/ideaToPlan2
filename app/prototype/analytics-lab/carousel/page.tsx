import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import CarouselReference from "@/components/analytics-lab/CarouselReference";
import LabShell from "@/components/analytics-lab/LabShell";

// The untouched five-display carousel, on its own route so that its code is not
// downloaded by the single-display pages.
export const metadata: Metadata = { title: "Renderer comparison: QYLAT Analytics | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };

export default function CarouselPage() {
  return <LabShell><CarouselReference /></LabShell>;
}

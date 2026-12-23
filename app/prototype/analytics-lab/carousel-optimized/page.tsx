import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import LabShell from "@/components/analytics-lab/LabShell";
import CarouselForReview from "@/components/carousel-optimized/CarouselForReview";

// The approved five-display carousel, optimized. Isolated and never indexed.
export const metadata: Metadata = { title: "Optimized carousel for review | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };

export default function OptimizedCarouselPage() {
  return <LabShell inquiry><CarouselForReview /></LabShell>;
}

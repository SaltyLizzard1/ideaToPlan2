import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import LabShell from "@/components/analytics-lab/LabShell";
import CarouselForReview from "@/components/carousel-refined/CarouselForReview";

// The optimized carousel with refined demonstrations and the logo entrance. Isolated and never indexed.
export const metadata: Metadata = { title: "Refined homepage hero for review | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };

export default function RefinedCarouselPage() {
  return (
    <LabShell inquiry>
      <CarouselForReview />
    </LabShell>
  );
}

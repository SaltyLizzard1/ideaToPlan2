import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import { notFound } from "next/navigation";
import LabShell from "@/components/analytics-lab/LabShell";
import CarouselWithMotion from "@/components/analytics-motion/CarouselWithMotion";
import LogoEntrance from "@/components/carousel-refined/LogoEntrance";
import r from "@/components/carousel-refined/header.module.css";
import s from "@/components/exhibit/exhibit.module.css";

// The refined hero with an Analytics motion study in place. Isolated and never indexed.
export const metadata: Metadata = { title: "Refined hero with Analytics motion | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };
export const dynamicParams = false;
export const generateStaticParams = () => [{ variant: "a" }, { variant: "b" }, { variant: "live" }];

export default async function Page({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  if (variant !== "a" && variant !== "b" && variant !== "live") notFound();
  return (
    <LabShell inquiry logo={<LogoEntrance className={s.brand} markClass={s.mark} wordClass={s.word} />} talkClass={{ wide: r.talk, phone: `${r.talk} ${r.talkPhone}` }}>
      <CarouselWithMotion variant={variant} />
    </LabShell>
  );
}

import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import { notFound } from "next/navigation";
import Solo from "@/components/analytics-motion/Solo";

// The Analytics display alone, for judging its motion. Isolated and never indexed.
export const metadata: Metadata = { title: "Analytics motion studies | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };
export const dynamicParams = false;
export const generateStaticParams = () => [{ variant: "a" }, { variant: "b" }, { variant: "live" }];

export default async function Page({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  if (variant !== "a" && variant !== "b" && variant !== "live") notFound();
  return <main><h1 className="sr-only">Analytics motion study {variant.toUpperCase()}</h1><Solo variant={variant} /></main>;
}

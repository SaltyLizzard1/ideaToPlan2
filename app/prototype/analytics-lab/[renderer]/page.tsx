import type { Metadata } from "next";
import "@fontsource-variable/outfit/wght.css";
import { notFound } from "next/navigation";
import LabShell from "@/components/analytics-lab/LabShell";
import LabStage from "@/components/analytics-lab/LabStage";
import type { Renderer } from "@/components/analytics-lab/timeline";

export const metadata: Metadata = { title: "Renderer comparison: QYLAT Analytics | IdeaToPlan", robots: { index: false, follow: false, nocache: true } };
export const dynamicParams = false;
const RENDERERS: Renderer[] = ["css", "css-optimized", "webgl"];
export const generateStaticParams = () => RENDERERS.map((renderer) => ({ renderer }));

export default async function LabPage({ params }: { params: Promise<{ renderer: string }> }) {
  const { renderer } = await params;
  const known = RENDERERS.find((r) => r === renderer);
  if (!known) notFound();
  return <LabShell><LabStage renderer={known} /></LabShell>;
}

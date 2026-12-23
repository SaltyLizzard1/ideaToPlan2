import type { AppId } from "@/components/coverflow/apps";

// What each display sells. The application itself is evidence, named second.
// Approved copy: change it here only. (apps.ts still holds the application
// names and addresses shared with the earlier prototypes.)
export const CAPABILITIES: Record<AppId, { title: string; value: string }> = {
  analytics: { title: "Data Integration & Analytics", value: "Connect your systems. Trust your data." },
  n8n: { title: "Intelligent Automation", value: "Eliminate repetitive work and streamline operations." },
  planning: { title: "AI-Powered Business Solutions", value: "Put artificial intelligence to work in your business." },
  media: { title: "Custom Tools & Applications", value: "Purpose-built software for the way you work." },
  qylat: { title: "Digital Platforms & Infrastructure", value: "Build connected, scalable digital experiences." },
};

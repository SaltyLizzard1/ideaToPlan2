// A local demonstration of the Discover Your Idea assessment. ILLUSTRATIVE.
// Questions and choices are the site's own (app/assessment/page.tsx in the
// QYLAT repository). The profile is a sample, not Liz's answers. The matches
// are SIMULATED: written by hand to the August 2026 matching instructions,
// not produced by the live workflow. Missing locally: the model call, the
// weekly trend list, and proof that the live instructions still match August.
// Nothing was submitted, triggered, saved or sent. Income, saturation and
// price fields are left out because nothing here supports them.

export const PROFILE = {
  hardSkills: ["AI & automation tools", "Technical support & IT"],
  softSkills: ["Problem-solving", "Organizing & systemizing", "Teaching & explaining"],
  workStyle: ["Behind the scenes", "Flexible hours", "Solo deep work", "Improving existing things"],
  values: ["Freedom & location independence", "Building something of my own", "Helping people directly"],
  hoursPerWeek: "10–20",
  incomeTarget: "$1,000–$2,500",
};

export type Match = { title: string; category: "Business" | "Freelance" | "Remote Job"; model: string; whyYou: string; firstStep: string };
export const MATCHES: Match[] = [
  { title: "Automation Rescue Service for Small Teams", category: "Business", model: "productized service",
    whyYou: "Fixing broken automations uses both your AI & automation tools and Technical support & IT skills. You like improving existing things, and the work can be done from anywhere.",
    firstStep: "Write a 1-page fix guide for one broken automation." },
  { title: "IT Starter Kit for Remote Workers", category: "Business", model: "digital product",
    whyYou: "Technical support & IT shows you what goes wrong when people work away from an office. Organizing & systemizing helps you turn that into checklists they can follow.",
    firstStep: "Write a 10-point checklist for setting up a laptop to work abroad." },
  { title: "Self-Paced AI Course for Beginners", category: "Business", model: "online course",
    whyYou: "AI & automation tools gives you the subject and Teaching & explaining makes it clear to beginners. A recorded course also suits working behind the scenes on flexible hours.",
    firstStep: "Record one 5-minute lesson that automates a single everyday task." },
  { title: "Plain-English AI Newsletter for Support Teams", category: "Business", model: "content business",
    whyYou: "It joins AI & automation tools with Technical support & IT, and it is solo work you can do on flexible hours.",
    firstStep: "Write 1 issue that tests a single AI tool on a common support question." },
  { title: "Help Desk Automation Specialist", category: "Freelance", model: "consulting",
    whyYou: "AI & automation tools and Technical support & IT are the two things this work needs, and it improves a system that already exists.",
    firstStep: "Map 1 support request from start to finish and mark each step a tool could handle." },
];

// Sanitized architecture of QYLAT Analytics. Names the kinds of systems and how
// data moves between them. No database names, endpoints, account or page IDs,
// tokens or credentials. Built as HTML rather than an image so it reads at
// 375px and stays selectable and accessible.

const STAGES = [
  {
    step: "1",
    title: "Sources",
    items: [
      "Instagram and Facebook (Meta Graph API)",
      "YouTube Data and YouTube Analytics APIs",
      "Google Analytics 4 Data API",
      "Tracked short links (/go/...) shared in posts and bios",
    ],
  },
  {
    step: "2",
    title: "Collection",
    items: [
      "Four scheduled daily syncs (Vercel Cron)",
      "Recent days re-read and overwritten, because platforms revise them",
      "Each link click recorded, then redirected with UTM tags",
      "Unknown links and failed click inserts logged, never dropped",
    ],
  },
  {
    step: "3",
    title: "Storage and rules",
    items: [
      "PostgreSQL on Neon, with versioned migrations",
      "Raw facts kept as received: user agents, daily snapshots",
      "One click classifier, inside the database",
      "Views that every figure reads, so there is one definition each",
    ],
  },
  {
    step: "4",
    title: "Reporting",
    items: [
      "Private Next.js dashboard on Vercel, behind a login",
      "Clicks joined to GA4 sessions, platforms and content themes",
      "Reconciliation query to check the dashboard against raw data",
      "Automated tests for the reporting rules",
    ],
  },
];

function Arrow() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center shrink-0" style={{ color: "#8B6914" }}>
      <span className="md:hidden text-2xl leading-none">↓</span>
      <span className="hidden md:inline text-2xl leading-none">→</span>
    </div>
  );
}

export default function ArchitectureDiagram() {
  return (
    <figure className="w-full">
      <div className="flex flex-col md:flex-row items-stretch gap-s3">
        {STAGES.map((stage, i) => (
          <div key={stage.title} className="contents">
            {i > 0 && <Arrow />}
            <div
              className="flex-1 rounded-xl card-pad"
              style={{ background: "#FFFFFF", border: "1px solid #E6DFC9" }}
            >
              <p
                className="font-sans uppercase text-xs mb-s2"
                style={{ color: "#8B6914", letterSpacing: "0.18em" }}
              >
                Step {stage.step}
              </p>
              <h3 className="font-serif font-bold mb-s3" style={{ color: "#0D1117", fontSize: "1.35rem" }}>
                {stage.title}
              </h3>
              <ul className="flex flex-col gap-s2">
                {stage.items.map((item) => (
                  <li key={item} className="font-sans text-sm leading-snug" style={{ color: "#3A3A36" }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <figcaption className="font-sans text-sm mt-s4 text-center" style={{ color: "#5A5A55" }}>
        How data moves through QYLAT Analytics. Simplified, with account details, endpoints and credentials left out.
      </figcaption>
    </figure>
  );
}

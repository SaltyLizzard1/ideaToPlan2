import Link from "next/link";
import Footer from "@/components/Footer";
import InquiryCTA from "@/components/InquiryCTA";

export default function ContactPage() {
  return (
    <>
      <main style={{ background: "#0D1117" }}>
        {/* Less space above the intro than the shared section rhythm gives: 28px on phones, up to 48px on wide screens. Same as About. */}
        <section className="section-y" style={{ paddingTop: "clamp(28px, 4vw, 48px)" }}>
          <div className="page-container">
            <div className="measure flex flex-col items-center text-center">
              <p
                className="font-sans uppercase tracking-widest text-xs mb-s3"
                style={{ color: "#C9A030", letterSpacing: "0.22em" }}
              >
                Contact
              </p>
              <h1
                className="font-serif font-bold leading-tight mb-s5"
                style={{ color: "#F5F0E8", fontSize: "clamp(2rem, 4vw, 3rem)" }}
              >
                Get in Touch
              </h1>
              <p
                className="font-sans leading-relaxed mb-s6"
                style={{ color: "#D0D0D0", fontSize: "1.05rem", lineHeight: 1.75 }}
              >
                Have a question about your business plan, the assessment, or visa-ready options?
                We&apos;re here to help.
              </p>
              <a
                href="mailto:ideatoplanincome@gmail.com"
                className="cta-shimmer gold-border inline-flex items-center gap-s2 rounded-full font-sans font-semibold"
                style={{
                  color: "#2D1A00",
                  fontSize: "1.05rem",
                  padding: "0.9rem 2.5rem",
                  textDecoration: "none",
                }}
              >
                ideatoplanincome@gmail.com
              </a>
            </div>
          </div>
        </section>

        {/* I2: professional project inquiries. Separate from the business plan
            contact above, which stays exactly as it was. */}
        <section className="section-y" style={{ borderTop: "1px solid rgba(201,160,48,0.18)" }}>
          <div className="page-container">
            <div className="measure flex flex-col items-center text-center">
              <p
                className="font-sans uppercase tracking-widest text-xs mb-s3"
                style={{ color: "#C9A030", letterSpacing: "0.22em" }}
              >
                Project inquiries
              </p>
              <h2
                className="font-serif font-bold leading-tight mb-s4"
                style={{ color: "#F5F0E8", fontSize: "clamp(1.7rem, 3.2vw, 2.4rem)" }}
              >
                Reporting, automation and systems integration
              </h2>
              <p
                className="font-sans leading-relaxed mb-s6"
                style={{ color: "#D0D0D0", fontSize: "1.05rem", lineHeight: 1.75 }}
              >
                I also take on technical projects for businesses: connecting systems, automating
                workflows and building reports whose numbers agree. Tell me what you are trying to fix
                or build.
              </p>
              <InquiryCTA source="Contact page" noteColor="#a89f8a" />
              <p className="font-sans text-sm mt-s6" style={{ color: "#a89f8a" }}>
                See an example:{" "}
                <Link
                  href="/case-studies/qylat-analytics"
                  style={{ color: "#E8C84A", textDecoration: "underline" }}
                >
                  QYLAT Analytics case study
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

import { INQUIRY_BUTTON_TEXT, INQUIRY_EMAIL, inquiryMailto } from "@/lib/inquiry";

type Props = {
  // Added to the subject line so Liz can see which page an inquiry came from.
  source?: string;
  // Text colour for the small address line under the button.
  noteColor?: string;
};

// The professional inquiry button. A mailto with a set subject and a short
// template: no form, database or new service (I2, smallest version).
export default function InquiryCTA({ source, noteColor = "#4A4A45" }: Props) {
  return (
    <div className="flex flex-col items-center gap-s3">
      <a
        href={inquiryMailto(source)}
        className="cta-shimmer gold-border inline-flex items-center gap-s2 rounded-full font-sans font-semibold"
        style={{
          color: "#2D1A00",
          fontSize: "1.05rem",
          padding: "0.9rem 2.5rem",
          textDecoration: "none",
        }}
      >
        {INQUIRY_BUTTON_TEXT}
      </a>
      <p className="font-sans text-sm" style={{ color: noteColor }}>
        Opens an email to {INQUIRY_EMAIL} with a few questions to answer.
      </p>
    </div>
  );
}

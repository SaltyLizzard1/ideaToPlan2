// The professional project inquiry pathway (I2). One setting decides where
// inquiries go, so switching to a professional address is a one-line change.
// Open decision (doc 06): keep ideatoplanincome@gmail.com or move to a
// professional address. This is the address the site already shows today.
export const INQUIRY_EMAIL = "ideatoplanincome@gmail.com";

export const INQUIRY_BUTTON_TEXT = "Start a project conversation";

export const INQUIRY_SUBJECT = "Project inquiry: IdeaToPlan";

export const INQUIRY_BODY = [
  "What are you trying to fix or build?",
  "",
  "",
  "Which tools or systems are involved?",
  "",
  "",
  "Is there a deadline?",
  "",
  "",
  "How did you hear about IdeaToPlan?",
  "",
].join("\n");

// mailto with the subject and template filled in. encodeURIComponent, not
// URLSearchParams: mail clients read "+" literally, not as a space.
export function inquiryMailto(source?: string): string {
  const subject = source ? `${INQUIRY_SUBJECT} (${source})` : INQUIRY_SUBJECT;
  return `mailto:${INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(INQUIRY_BODY)}`;
}

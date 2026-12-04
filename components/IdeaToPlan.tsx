"use client";

import {
  X,
  CheckCircle,
  AlertCircle,
  Loader,
} from "lucide-react";
import { useState, useEffect, useLayoutEffect, useRef } from "react";
import Portal from "@/components/Portal";
import { getStripeLink } from "@/lib/stripe";
import { PLANS } from "@/lib/plans";
import AutoGrowTextarea from "@/components/AutoGrowTextarea";
import { useCheckoutRedirect } from "@/components/useCheckoutRedirect";
import VisaWaitlistModal from "./VisaWaitlistModal";
import { STAGE_OPTIONS, ASSET_OPTIONS, toggleAsset, toggleNone, toAssetsInPlace } from "@/lib/intakeState";

type FormData = {
  fullName: string;
  email: string;
  businessIdea: string;
  targetAudience: string;
  problem: string;
  industry: string;
  location: string;
  revenueModel: string;
  differentiation: string;
  businessStage: string;
  assetsInPlace: string[];
  assetsNone: boolean;
  existingAssets: string;
  priorWork: string;
  budget: string;
  planGoal: string;
  planType: string;
  expedited24h: string;
  founderBackground: string;
  fundingAsk: string;
  useOfFunds: string;
  currentTraction: string;
  exitVision: string;
  loanAmount: string;
  loanUse: string;
  creditStanding: string;
  existingDebt: string;
  assetsCollateral: string;
  currentRevenue: string;
  yearsInBusiness: string;
};

type SubmitStatus = "idle" | "loading" | "success" | "error";

const initialForm: FormData = {
  fullName: "",
  email: "",
  businessIdea: "",
  targetAudience: "",
  problem: "",
  industry: "",
  location: "",
  revenueModel: "",
  differentiation: "",
  businessStage: "",
  assetsInPlace: [],
  assetsNone: false,
  existingAssets: "",
  priorWork: "",
  budget: "",
  planGoal: "",
  planType: "",
  expedited24h: "no",
  founderBackground: "",
  fundingAsk: "",
  useOfFunds: "",
  currentTraction: "",
  exitVision: "",
  loanAmount: "",
  loanUse: "",
  creditStanding: "",
  existingDebt: "",
  assetsCollateral: "",
  currentRevenue: "",
  yearsInBusiness: "",
};

type PlanOption = {
  value: string;
  title: string;
  price: string;
  description: string;
  comingSoon?: boolean;
};

const PLAN_OPTIONS: PlanOption[] = [
  {
    value: "Starter",
    title: "Starter",
    price: "$25",
    description:
      "Full business plan PDF: market fit, revenue model, 90-day actions, and marketing basics. Ideal when you need a solid roadmap without extra research layers.",
  },
  {
    value: "Growth",
    title: "Growth",
    price: "$50",
    description:
      "Everything in Starter plus deeper competitor and positioning analysis: who else is solving this, how you stand out, and clearer differentiation for pitches or strategy.",
  },
  {
    value: "Visa / Immigration",
    title: "Visa / Immigration",
    price: "$599",
    description:
      "Plan structured for visa and immigration contexts: business narrative, viability framing, and language aligned with what officers and advisors typically expect.",
    comingSoon: true,
  },
];

const GOLD_GRADIENT =
  "linear-gradient(135deg, #6B4C08 0%, #C9A030 35%, #F5D020 60%, #E8C84A 80%, #6B4C08 100%)";

const GOLD_BUTTON_TEXT_STYLE = {
  color: "#2D1A00",
  border: "1.5px solid #7A5C0A",
} as const;

const INPUT_CLASS =
  "w-full border border-[#E8E4DB] rounded-lg px-s4 py-s3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#C9A030] transition";

export default function IdeaToPlan() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormData>(initialForm);
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  // What the server says happened to the order: a plan run started, one was already under way, or a
  // plan already exists for this payment. The success screen says which, so it never claims a start
  // that did not happen.
  const [submitState, setSubmitState] = useState<"started" | "in_progress" | "already_completed">("started");
  const [stripeSessionId, setStripeSessionId] = useState<string | null>(null);
const [paymentError, setPaymentError] = useState("");
  const [planSelected, setPlanSelected] = useState(false);
  const { redirecting, startRedirect } = useCheckoutRedirect();
  const [pulsing, setPulsing] = useState(false);
  const [showPrefillNote, setShowPrefillNote] = useState(false);
  const [showVisaModal, setShowVisaModal] = useState(false);
  const cardsRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const formScrollRef = useRef<HTMLDivElement>(null);

  // On return from Stripe, verify the session and open the modal
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    if (!sessionId) return;

    fetch("/api/verify-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.paid) {
          setStripeSessionId(sessionId);

          // Fallback chain: sourceMatch (from Stripe redirect) → sessionStorage.i2p_prefill_idea (old flow) → empty
          let sourceMatch = data.sourceMatch || null;
          let fallbackIdea = "";

          if (!sourceMatch) {
            try {
              const raw = sessionStorage.getItem("i2p_prefill_idea");
              if (raw) {
                const p = JSON.parse(raw);
                const parts: string[] = [];
                if (p.title) parts.push(p.title + ".");
                if (p.description) parts.push(p.description);
                if (p.uniqueAngle) parts.push("My angle: " + p.uniqueAngle);
                fallbackIdea = parts.join(" ");
              }
            } catch {}
          }

          // Pre-fill from sourceMatch or fallback
          const prefilled: Partial<FormData> = {
            planType: data.planType ?? undefined,
            email: data.email || "",
            fullName: data.customerName || "",
          };

          let hasPrefill = false;

          if (sourceMatch) {
            prefilled.businessIdea = sourceMatch.description || "";
            prefilled.differentiation = sourceMatch.whyYou || "";
            prefilled.targetAudience = sourceMatch.targetCustomer || "";
            prefilled.industry = sourceMatch.industry || "";
            prefilled.problem = sourceMatch.problem || "";
            prefilled.revenueModel = sourceMatch.revenueModel || "";
            prefilled.planGoal = "personal-roadmap";
            hasPrefill = !!prefilled.businessIdea || !!prefilled.differentiation;
          } else if (fallbackIdea) {
            prefilled.businessIdea = fallbackIdea;
            hasPrefill = true;
          }

          setForm((prev) => ({
            ...prev,
            ...prefilled,
          }));

          if (hasPrefill) {
            setShowPrefillNote(true);
          }

          // Fire GA4 purchase event (deduplicated by session_id)
          try {
            if (typeof window !== 'undefined' && (window as any).gtag) {
              (window as any).gtag('event', 'purchase', {
                currency: 'USD',
                value: data.planType === 'Growth' ? 50 : 25,
                transaction_id: sessionId,
              });
            }
          } catch (err) {
            console.error('[GA4] Purchase event fire failed:', err);
          }

          setShowForm(true);
          history.replaceState(null, "", window.location.pathname);
        } else {
          setPaymentError(
            "Payment could not be verified. Please try again or contact support."
          );
        }
      })
      .catch(() => {
        setPaymentError("Payment verification failed. Please try again.");
      });
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const t = e.target;
    if (t.type === "checkbox" && "checked" in t) {
      setForm((prev) => ({
        ...prev,
        [t.name]: (t as HTMLInputElement).checked ? "yes" : "no",
      }));
      return;
    }
    setForm((prev) => ({ ...prev, [t.name]: t.value }));
  };

  // "None of these yet" and the individual items can never both be set.
  const handleAssetToggle = (key: string) => {
    setForm((prev) => {
      const next = toggleAsset({ items: prev.assetsInPlace, none: prev.assetsNone }, key);
      return { ...prev, assetsInPlace: next.items, assetsNone: next.none };
    });
  };

  const handleAssetsNone = () => {
    setForm((prev) => {
      const next = toggleNone({ items: prev.assetsInPlace, none: prev.assetsNone });
      return { ...prev, assetsInPlace: next.items, assetsNone: next.none };
    });
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    const { assetsInPlace, assetsNone, ...fields } = form;

    try {
      const res = await fetch("/api/submit-idea", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // A skipped checklist is sent as not answered, so it stays unknown and never becomes "none".
        body: JSON.stringify({
          ...fields,
          assetsInPlace: toAssetsInPlace({ items: assetsInPlace, none: assetsNone }),
          stripeSessionId,
        }),
      });

      if (res.ok) {
        let state: unknown;
        try {
          state = (await res.json())?.state;
        } catch {}
        setSubmitState(state === "in_progress" || state === "already_completed" ? state : "started");
        setStatus("success");
        sessionStorage.removeItem("i2p_prefill_idea");
        setForm(initialForm);
      } else {
        let serverMsg = "";
        try {
          const json = await res.json();
          serverMsg = json?.error ?? "";
        } catch {}

        let msg: string;
        if (res.status === 409) {
          msg = serverMsg || "This payment has already been used for a submission.";
        } else if (res.status === 413) {
          msg = "Your idea text is too long. Please shorten it and resubmit.";
        } else if (res.status === 429) {
          msg = "Too many attempts. Please wait a few minutes and try again.";
        } else {
          msg =
            "Something went wrong and your submission was NOT received. Please try again, or email us and we will sort it out. Your payment is safe.";
        }

        setErrorMsg(msg);
        setStatus("error");
      }
    } catch (err: unknown) {
      console.error(err);
      setErrorMsg("Something went wrong. Please try again or email us directly.");
      setStatus("error");
    }
  };

  const handlePaymentCTA = () => {
    const planType = form.planType === "Growth" ? "Growth" : "Starter";
    startRedirect(getStripeLink(planType));
  };

  const handleGetStarted = () => {
    cardsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setPulsing(true);
    setTimeout(() => setPulsing(false), 900);
  };



  const isDirty = () =>
    JSON.stringify(form) !== JSON.stringify(initialForm) &&
    status !== "success";

  const closeForm = () => {
    if (isDirty() && !window.confirm("Discard your answers? Your progress will be lost.")) {
      return;
    }
    setShowForm(false);
    setPaymentError("");
    setStatus("idle");
    setErrorMsg("");
  };

  // The overlay owns the screen while it is open, including when it is only
  // reporting that verification failed.
  const overlayOpen = showForm || !!paymentError;

  useEffect(() => {
    if (!overlayOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [overlayOpen]);

  // Before paint, and again once the pre-filled values have landed, so the
  // form always opens on its heading rather than on the first empty field.
  useLayoutEffect(() => {
    if (!overlayOpen) return;
    const el = formScrollRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const raf = requestAnimationFrame(() => { el.scrollTop = 0; });
    const timer = setTimeout(() => { el.scrollTop = 0; }, 120);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [overlayOpen, showForm, paymentError]);

  return (
    <section
      id="pricing"
      className="section-y section-fill section-snap scroll-mt-[var(--header-h)]"
      style={{
        background: "#0D1117",
        paddingTop: "clamp(28px, 4vw, 48px)",
        backgroundImage:
          "radial-gradient(circle, rgba(201,160,48,0.06) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }}
    >
      <div className="page-container">
        <div className="text-center mb-s4">
          <p
            className="font-sans text-xs uppercase tracking-[0.2em] mb-s2"
            style={{ color: "#C9A030" }}
          >
            Business Plans
          </p>
          <h2
            className="text-3xl md:text-4xl font-serif font-bold mb-s2"
            style={{ color: "#F5E9C9" }}
          >
            Your business plan in 72 hours.
          </h2>
          <p
            className="text-base font-medium measure"
            style={{ color: "#E8E4DB" }}
          >
            Built by AI, finished by a human. Every plan is reviewed by hand before it reaches you.
          </p>
        </div>

        <div>
          <div
            ref={cardsRef}
            className="pricing-grid grid md:grid-cols-3 grid-gap mb-s4 rounded-2xl transition-all duration-300"
            style={pulsing ? { outline: "2px solid #C9A030", outlineOffset: "6px" } : undefined}
          >
            {/* The purchasable tiers, in the order lib/plans.ts gives them, so
                this section and the chooser can never disagree about which
                comes first. */}
            {PLANS.map((plan) => {
              const selected = form.planType === plan.name;
              return (
                <div
                  key={plan.name}
                  className={`rounded-2xl card-pad flex flex-col card-hover-lift cursor-pointer transition-all ${
                    selected
                      ? "border-2 border-[#C9A030] scale-[1.02]"
                      : "border border-[#E8E4DB] bg-white shadow-sm"
                  }`}
                  style={
                    selected
                      ? { background: "#FDFBF4", boxShadow: "0 8px 24px rgba(201, 160, 48, 0.18)" }
                      : undefined
                  }
                  onClick={() => { setForm((prev) => ({ ...prev, planType: plan.name })); setPlanSelected(true); }}
                >
                  <h3 className="text-xl font-bold text-gray-900 mb-s1">{plan.name}</h3>
                  <p className="font-bold text-2xl mb-s1" style={{ color: "#0D1117" }}>
                    {plan.price}
                  </p>
                  <p className="text-sm text-gray-500 mb-s4">{plan.tagline}</p>
                  <ul className="space-y-s2 text-sm text-gray-700 flex-1">
                    {plan.features.map((item, i) => (
                      <li key={i} className="flex items-start gap-s2">
                        <span className="font-bold mt-0.5" style={{ color: "#0D1117" }}>
                          ✓
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}

            {/* Visa / Immigration — Notify-me capture (not purchasable yet) */}
            <div className="border border-dashed border-[#E8E4DB] rounded-2xl card-pad bg-white shadow-sm flex flex-col relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gray-100 text-gray-500 text-xs font-bold px-s4 py-s1 rounded-full border border-gray-200">
                Coming soon
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-s1">Visa / Immigration</h3>
              <p className="text-gray-500 font-bold text-2xl mb-s1">$599</p>
              <p className="text-sm text-gray-500 mb-s4">
                Plan structured for visa and immigration contexts: business narrative, viability framing, and language aligned with what officers and advisors typically expect.
              </p>

              <div className="flex-1 flex flex-col justify-end">
                <button
                  onClick={() => setShowVisaModal(true)}
                  className="w-full py-s2 text-sm font-semibold rounded-lg border border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Notify Me When Available
                </button>
              </div>
            </div>

          </div>

          <p className="text-center text-sm font-medium mb-s4" style={{ color: "#B0AA9E" }}>
            Special introductory offer: plans start at $25. Delivered within
            72 hours, reviewed by a real person before it reaches you.
          </p>

          <div className="text-center">
            <button
              onClick={planSelected ? handlePaymentCTA : handleGetStarted}
              disabled={redirecting}
              className="px-10 py-s4 text-lg font-semibold rounded-lg cta-shimmer shadow-lg flex items-center gap-s2 mx-auto disabled:opacity-60"
              style={GOLD_BUTTON_TEXT_STYLE}
            >
              {redirecting ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Redirecting to payment...
                </>
              ) : planSelected ? (
                <>
                  Build My Plan
                  <span className="font-normal opacity-75">
                    · {form.planType === "Growth" ? "$50" : "$25"}
                  </span>
                </>
              ) : (
                "Build My Plan"
              )}
            </button>
            <p
              className="text-center mt-s3 mx-auto"
              style={{ color: "#B0AA9E", fontSize: "13px", maxWidth: "560px" }}
            >
              After payment: a 3&ndash;5 minute form about your idea (bank loan and investor plans ask for financials), then your plan is delivered within 72 hours, and you can email me questions about it any time.
            </p>
            <p
              className="text-center mt-s2 mx-auto"
              style={{ color: "#B0AA9E", fontSize: "13px", maxWidth: "560px" }}
            >
              Not happy? I will keep revising until it is{" "}
              <a href="/terms#refunds" style={{ color: "#B0AA9E", textDecoration: "underline", textUnderlineOffset: "2px" }}>
                right
              </a>
              .
            </p>
          </div>
        </div>
      </div>

      {overlayOpen && (
        <Portal>
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-s4 bg-black/60 backdrop-blur-sm"
        >
          <div
            ref={formRef}
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col overflow-hidden"
            style={{ maxHeight: "calc(100dvh - 2 * var(--spacing-s4))" }}
          >
            <div
              className="flex items-center justify-between px-s5 py-s4 border-b"
              style={{ borderColor: "#E8E4DB" }}
            >
              <div>
                <h3 className="text-lg font-bold" style={{ color: "#0D1117" }}>
                  {paymentError ? "We could not verify your payment" : "Tell Us About Your Idea"}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {paymentError ? "Your card may still have been charged." : "Takes about 3 minutes."}
                </p>
              </div>
              <button
                onClick={closeForm}
                className="p-s2 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div
              ref={formScrollRef}
              className="overflow-y-auto flex-1 card-pad"
              style={{ overflowAnchor: "none" }}
            >
              {paymentError ? (
                <div className="flex items-start gap-s3 bg-red-50 border border-red-200 rounded-lg p-s4">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-red-700 text-sm">{paymentError}</p>
                    <p className="text-red-700 text-sm mt-s2">
                      Email ideatoplanincome@gmail.com with your payment confirmation and we will sort it out.
                    </p>
                  </div>
                </div>
              ) : status === "success" ? (
                <div className="text-center py-s6">
                  <CheckCircle
                    className="w-16 h-16 mx-auto mb-s4"
                    style={{ color: "#C9A030" }}
                  />
                  <h3 className="text-2xl font-bold mb-s3" style={{ color: "#0D1117" }}>
                    {submitState === "already_completed"
                      ? "Your plan is already prepared"
                      : submitState === "in_progress"
                        ? "We already have your order"
                        : "You’re in the queue!"}
                  </h3>
                  <p className="text-gray-600 mb-s2">
                    {submitState === "already_completed"
                      ? "A plan has already been prepared for this payment, so nothing new was started."
                      : submitState === "in_progress"
                        ? "Your plan is already being prepared from the answers you sent earlier, so nothing new was started. Delivery within 72 hours of your first submission."
                        : "Payment received and idea submitted. Your plan is in the queue. Delivery within 72 hours."}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {submitState === "started"
                      ? "Check your inbox and spam, just in case."
                      : "Check your inbox and spam. If you need a change, or cannot find it, email us and we will sort it out."}
                  </p>
                  <button
                    onClick={closeForm}
                    className="mt-s5 px-s6 py-s3 font-semibold rounded-lg cta-shimmer"
                    style={GOLD_BUTTON_TEXT_STYLE}
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  {status === "error" && (
                    <div className="flex items-start gap-s3 bg-red-50 border border-red-200 rounded-lg p-s4 mb-s5">
                      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      <p className="text-red-700 text-sm">{errorMsg}</p>
                    </div>
                  )}

                  <form id="intake-form" onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-s4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          name="fullName"
                          value={form.fullName}
                          onChange={handleChange}
                          required
                          placeholder="Jane Smith"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          Email <span className="text-red-500">*</span>
                        </label>
                        <input
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={handleChange}
                          required
                          placeholder="jane@example.com"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-s1">
                        Describe your business idea <span className="text-red-500">*</span>
                      </label>
                      {showPrefillNote && (
                        <div className="flex items-center justify-between mb-s2 px-s1">
                          <span className="text-xs" style={{ color: "#6B6B66" }}>
                            Pre-filled from your assessment match, edit freely.
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowPrefillNote(false)}
                            className="text-xs ml-s3 opacity-50 hover:opacity-100 transition-opacity"
                            style={{ color: "#6B6B66" }}
                          >
                            ✕
                          </button>
                        </div>
                      )}
                      <AutoGrowTextarea
                        name="businessIdea"
                        value={form.businessIdea}
                        onChange={handleChange}
                        required
                        rows={3}
                        maxLength={5000}
                        placeholder="What's the idea? Give us the overview."
                        className={`${INPUT_CLASS}`}
                      />
                      <p
                        className="text-xs text-right mt-s1"
                        style={{ color: form.businessIdea.length > 4500 ? "#C9A030" : "#9CA3AF" }}
                      >
                        {form.businessIdea.length} / 5000
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-s1">
                        What problem does it solve? <span className="text-red-500">*</span>
                      </label>
                      <AutoGrowTextarea
                        name="problem"
                        value={form.problem}
                        onChange={handleChange}
                        required
                        rows={2}
                        placeholder="What pain point are you solving?"
                        className={`${INPUT_CLASS}`}
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-s4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          Industry / type of business <span className="text-red-500">*</span>
                        </label>
                        <input
                          name="industry"
                          value={form.industry}
                          onChange={handleChange}
                          required
                          placeholder="e.g. E-commerce, Consulting, SaaS"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          Where will you operate?
                        </label>
                        <input
                          name="location"
                          value={form.location}
                          onChange={handleChange}
                          placeholder="City, State or Online/Location-independent"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-s1">
                        Where are you today? <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="businessStage"
                        value={form.businessStage}
                        onChange={handleChange}
                        required
                        className={`${INPUT_CLASS} bg-white`}
                      >
                        <option value="">Select one...</option>
                        {STAGE_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-s4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          Current annual revenue
                        </label>
                        <input
                          name="currentRevenue"
                          value={form.currentRevenue}
                          onChange={handleChange}
                          placeholder="e.g. $150,000 or Pre-revenue"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          Years in business
                        </label>
                        <input
                          name="yearsInBusiness"
                          value={form.yearsInBusiness}
                          onChange={handleChange}
                          placeholder="e.g. 5 years or New business"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-s1">
                        Who is your target customer? <span className="text-red-500">*</span>
                      </label>
                      <AutoGrowTextarea
                        name="targetAudience"
                        value={form.targetAudience}
                        onChange={handleChange}
                        required
                        rows={2}
                        placeholder="e.g. Freelance designers aged 30–45 who want to go full-time"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-s4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          How will you make money?
                        </label>
                        <AutoGrowTextarea
                          name="revenueModel"
                          value={form.revenueModel}
                          onChange={handleChange}
                          rows={2}
                          placeholder="e.g. Subscriptions, one-time sales, services"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          What makes you different?
                        </label>
                        <AutoGrowTextarea
                          name="differentiation"
                          value={form.differentiation}
                          onChange={handleChange}
                          rows={2}
                          placeholder="Your edge over competitors"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <fieldset>
                      <legend className="block text-sm font-semibold text-gray-700 mb-s1">
                        What do you already have in place? (optional)
                      </legend>
                      <p className="text-xs text-gray-500 mb-s2">Tick all that apply.</p>
                      <div className="grid sm:grid-cols-2 gap-x-s4 gap-y-s2">
                        {ASSET_OPTIONS.map((o) => (
                          <label key={o.value} className="flex items-start gap-s2 text-sm text-gray-800">
                            <input
                              type="checkbox"
                              className="mt-1"
                              checked={form.assetsInPlace.includes(o.value)}
                              onChange={() => handleAssetToggle(o.value)}
                            />
                            <span>{o.label}</span>
                          </label>
                        ))}
                        <label className="flex items-start gap-s2 text-sm text-gray-800">
                          <input
                            type="checkbox"
                            className="mt-1"
                            checked={form.assetsNone}
                            onChange={handleAssetsNone}
                          />
                          <span>None of these yet</span>
                        </label>
                      </div>
                    </fieldset>

                    <div className="grid sm:grid-cols-2 gap-s4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          Add numbers or details if you can (optional)
                        </label>
                        <AutoGrowTextarea
                          name="existingAssets"
                          value={form.existingAssets}
                          onChange={handleChange}
                          rows={2}
                          maxLength={5000}
                          placeholder="e.g. 4,000 Instagram followers, 300 email subscribers, existing website, pays for Squarespace and Calendly"
                          className={INPUT_CLASS}
                        />
                        <p
                          className="text-xs text-right mt-s1"
                          style={{ color: form.existingAssets.length > 4500 ? "#C9A030" : "#9CA3AF" }}
                        >
                          {form.existingAssets.length} / 5000
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          What have you already done? (optional)
                        </label>
                        <AutoGrowTextarea
                          name="priorWork"
                          value={form.priorWork}
                          onChange={handleChange}
                          rows={2}
                          maxLength={5000}
                          placeholder="Research, customer interviews, prototype, website, sales, marketing tests, product development, etc."
                          className={INPUT_CLASS}
                        />
                        <p
                          className="text-xs text-right mt-s1"
                          style={{ color: form.priorWork.length > 4500 ? "#C9A030" : "#9CA3AF" }}
                        >
                          {form.priorWork.length} / 5000
                        </p>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-s4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          Approximate startup budget
                        </label>
                        <select
                          name="budget"
                          value={form.budget}
                          onChange={handleChange}
                          className={`${INPUT_CLASS} bg-white`}
                        >
                          <option value="">Select range...</option>
                          <option value="under5k">Under $5,000</option>
                          <option value="5k-25k">$5,000 – $25,000</option>
                          <option value="25k-50k">$25,000 – $50,000</option>
                          <option value="50k-100k">$50,000 – $100,000</option>
                          <option value="notsure">Not sure yet</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-s1">
                          Goal for this plan
                        </label>
                        <select
                          name="planGoal"
                          value={form.planGoal}
                          onChange={handleChange}
                          className={`${INPUT_CLASS} bg-white`}
                        >
                          <option value="">Select goal...</option>
                          <option value="bank-loan">Bank loan</option>
                          <option value="investor">Investor pitch</option>
                          <option value="personal-roadmap">Personal roadmap</option>
                        </select>
                      </div>
                    </div>

                    {form.planGoal === "bank-loan" && (
                      <div
                        className="space-y-s4 rounded-xl p-s4"
                        style={{
                          border: "1px solid #E8E4DB",
                          background: "white",
                        }}
                      >
                        <p className="text-sm font-semibold" style={{ color: "#5C4206" }}>
                          Bank Loan Details
                        </p>
                        <div className="grid sm:grid-cols-2 gap-s4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-s1">
                              Loan amount requested
                            </label>
                            <input
                              name="loanAmount"
                              value={form.loanAmount}
                              onChange={handleChange}
                              placeholder="e.g. $50,000 SBA loan"
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-s1">
                              Intended use of loan
                            </label>
                            <input
                              name="loanUse"
                              value={form.loanUse}
                              onChange={handleChange}
                              placeholder="e.g. Equipment, working capital, inventory"
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-s4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-s1">
                              Credit &amp; financial standing
                            </label>
                            <input
                              name="creditStanding"
                              value={form.creditStanding}
                              onChange={handleChange}
                              placeholder="e.g. Good credit, no bankruptcies"
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-s1">
                              Existing debt or obligations
                            </label>
                            <input
                              name="existingDebt"
                              value={form.existingDebt}
                              onChange={handleChange}
                              placeholder="e.g. Car loan, no other business debt"
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-s1">
                            Collateral and assets
                          </label>
                          <AutoGrowTextarea
                            name="assetsCollateral"
                            value={form.assetsCollateral}
                            onChange={handleChange}
                            rows={3}
                            placeholder="e.g. Vehicle or property as collateral, savings, equipment"
                            className={`${INPUT_CLASS}`}
                          />
                        </div>
                      </div>
                    )}

                    {form.planGoal === "investor" && (
                      <div
                        className="space-y-s4 rounded-xl p-s4"
                        style={{
                          border: "1px solid #E8E4DB",
                          background: "white",
                        }}
                      >
                        <p className="text-sm font-semibold" style={{ color: "#5C4206" }}>
                          Investor Pitch Details
                        </p>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-s1">
                            Your background
                          </label>
                          <AutoGrowTextarea
                            name="founderBackground"
                            value={form.founderBackground}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Relevant experience and why you're the right person to build this."
                            className={`${INPUT_CLASS}`}
                          />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-s4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-s1">
                              Funding ask
                            </label>
                            <input
                              name="fundingAsk"
                              value={form.fundingAsk}
                              onChange={handleChange}
                              placeholder="e.g. $500K seed round"
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-s1">
                              Current traction
                            </label>
                            <input
                              name="currentTraction"
                              value={form.currentTraction}
                              onChange={handleChange}
                              placeholder="Revenue, users, pilots, waitlist, etc."
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-s1">
                            Use of funds
                          </label>
                          <AutoGrowTextarea
                            name="useOfFunds"
                            value={form.useOfFunds}
                            onChange={handleChange}
                            rows={2}
                            placeholder="What will the investment capital be used for?"
                            className={`${INPUT_CLASS}`}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-s1">
                            Exit vision
                          </label>
                          <AutoGrowTextarea
                            name="exitVision"
                            value={form.exitVision}
                            onChange={handleChange}
                            rows={2}
                            placeholder="Acquisition, IPO, lifestyle business? What does success look like in 5–7 years?"
                            className={`${INPUT_CLASS}`}
                          />
                        </div>
                      </div>
                    )}

                    {/* Plan locked to paid tier */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-s1">
                        Plan type
                      </label>
                      <div
                        className="flex items-center gap-s3 px-s4 py-s3 rounded-lg border"
                        style={{ borderColor: "#C9A030", background: "white" }}
                      >
                        <span
                          className="text-xs font-bold uppercase tracking-wide px-s2 py-0.5 rounded-full"
                          style={{ background: GOLD_GRADIENT, color: "#2D1A00" }}
                        >
                          Paid
                        </span>
                        <span className="font-semibold text-sm text-gray-800">
                          {form.planType}
                        </span>
                        <span className="text-xs text-gray-500 ml-auto">
                          {PLAN_OPTIONS.find((p) => p.value === form.planType)?.price}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-s1">
                        Locked to your payment. Contact us to change plans.
                      </p>
                    </div>

                  </form>
                </>
              )}
            </div>

            {/* Submit is pinned so a long form never buries it. Everything the
                form requires is pre-filled after payment, so a buyer who is
                happy with it can send without scrolling at all. Native
                validation still jumps to the first empty required field. */}
            {!paymentError && status !== "success" && (
              <div
                className="shrink-0 border-t px-s4 py-s3"
                style={{ borderColor: "#E8E4DB", background: "#FFFFFF" }}
              >
                <button
                  type="submit"
                  form="intake-form"
                  disabled={status === "loading"}
                  className="w-full py-s4 text-lg font-semibold rounded-lg cta-shimmer shadow-md flex items-center justify-center gap-s2 disabled:opacity-50"
                  style={GOLD_BUTTON_TEXT_STYLE}
                >
                  {status === "loading" ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Submit Your Idea"
                  )}
                </button>
                <p className="text-center text-xs text-gray-400 mt-s2">
                  Your plan will be delivered within 72 hours. You can email me questions about it any time.
                </p>
              </div>
            )}
          </div>
        </div>
        </Portal>
      )}
      <VisaWaitlistModal isOpen={showVisaModal} onClose={() => setShowVisaModal(false)} />
    </section>
  );
}

"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
  Loader2,
  ExternalLink,
  Lock
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const PLANS = [
  {
    id: "solo",
    name: "Solo Chair / Agent",
    usdPrice: "$99",
    inrPrice: "₹8,999",
    minutes: "120 AI voice minutes / mo",
    overage: "$0.38 / extra AI minute",
    usdPaymentUrl: "", // Optional USD Razorpay link
    inrPaymentUrl: "", // Paste your ₹8,999 Razorpay link here
    desc: "Affordable entry plan for solo doctors & independent realtors",
    features: [
      "Zyntax AI Beta 2.0 access",
      "After-hours & overflow call answering",
      "Calendar appointment & visit booking",
      "Live call and booking dashboard"
    ]
  },
  {
    id: "starter",
    name: "Starter",
    usdPrice: "$199",
    inrPrice: "₹16,500",
    minutes: "300 AI voice minutes / mo",
    overage: "$0.35 / extra AI minute",
    usdPaymentUrl: "https://rzp.io/rzp/r53gPMW",
    inrPaymentUrl: "https://rzp.io/rzp/r53gPMW",
    desc: "Ideal for active clinics & boutique offices",
    features: [
      "24/7 English & Hinglish AI Receptionist",
      "Calendar sync + automated reminders",
      "Dental urgent routing or buyer check",
      "Live call and booking dashboard"
    ]
  },
  {
    id: "growth",
    name: "Growth",
    usdPrice: "$299",
    inrPrice: "₹24,900",
    minutes: "850 AI voice minutes / mo",
    overage: "$0.28 / extra AI minute",
    popular: true,
    usdPaymentUrl: "https://rzp.io/rzp/3eQDS7V",
    inrPaymentUrl: "https://rzp.io/rzp/3eQDS7V",
    desc: "Unlocks Zyntax AI vAdvance for busy clinics & brokerages",
    features: [
      "Unlocks Zyntax AI vAdvance engine",
      "6-Month Patient Recall reminders",
      "Fast outbound inquiry follow-up",
      "Instant Human Takeover toggle"
    ]
  },
  {
    id: "enterprise",
    name: "Enterprise",
    usdPrice: "$599",
    inrPrice: "₹49,900",
    minutes: "2,000 AI voice minutes / mo",
    overage: "$0.25 / extra AI minute",
    usdPaymentUrl: "https://rzp.io/rzp/w3BVMlv",
    inrPaymentUrl: "https://rzp.io/rzp/w3BVMlv",
    desc: "For multi-location networks & high-volume desks",
    features: [
      "Full Zyntax AI vAdvance + multi-location",
      "Dedicated SIP trunking & custom scripts",
      "CRM webhook & multi-chair routing",
      "Priority onboarding support"
    ]
  }
];

function BillingContent() {
  const searchParams = useSearchParams();
  const initialPlan = searchParams.get("plan") || "growth";

  const [selectedPlan, setSelectedPlan] = useState<string>(initialPlan);
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [activePlan, setActivePlan] = useState<string>("7-Day Free Pilot (Beta 2.0)");
  const [activating, setActivating] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [billingEmail, setBillingEmail] = useState("");
  const [statusNote, setStatusNote] = useState("");

  useEffect(() => {
    async function verifyUserSession() {
      const savedPlan = localStorage.getItem("zyntax_active_plan");
      if (savedPlan) setActivePlan(savedPlan);

      if (isSupabaseConfigured && supabase) {
        const {
          data: { session }
        } = await supabase.auth.getSession();

        if (session?.user) {
          setIsAuthenticated(true);
          setBillingEmail(session.user.email || "");
        } else {
          setIsAuthenticated(false);
        }
      } else {
        const localUser = localStorage.getItem("zyntax_user");
        if (localUser) {
          setIsAuthenticated(true);
          try {
            setBillingEmail(JSON.parse(localUser).email || "");
          } catch {}
        }
      }
      setCheckingAuth(false);
    }
    verifyUserSession();
  }, []);

  const handleActivatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusNote("");

    if (!isAuthenticated) {
      window.location.href = `/signup?redirect=${encodeURIComponent(`/billing?plan=${selectedPlan}`)}`;
      return;
    }

    setActivating(true);
    const chosen = PLANS.find((p) => p.id === selectedPlan) || PLANS[2];
    const targetUrl = currency === "USD" ? chosen.usdPaymentUrl : chosen.inrPaymentUrl;
    const displayPrice = currency === "USD" ? chosen.usdPrice : chosen.inrPrice;

    try {
      if (!targetUrl) {
        setStatusNote(
          "Solo plan payment link is being finalized. You can start your 7-Day Free Pilot from the dashboard with $0 due today."
        );
        return;
      }

      if (isSupabaseConfigured && supabase) {
        const {
          data: { session }
        } = await supabase.auth.getSession();

        if (!session?.user) {
          setIsAuthenticated(false);
          window.location.href = `/signup?redirect=${encodeURIComponent(`/billing?plan=${selectedPlan}`)}`;
          return;
        }

        await supabase
          .from("tenants")
          .update({ plan_tier: chosen.id })
          .eq("user_id", session.user.id);
      }

      localStorage.setItem("zyntax_active_plan", `${chosen.name} (${displayPrice}/mo)`);
      window.location.href = targetUrl;
    } finally {
      setActivating(false);
    }
  };

  const currentPlanObj = PLANS.find((p) => p.id === selectedPlan) || PLANS[2];
  const currentPriceLabel =
    currency === "USD" ? currentPlanObj.usdPrice : currentPlanObj.inrPrice;

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-slate-300 flex items-center justify-center text-xs gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
        <span>Verifying workspace session...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F2937] pb-5">
          <a
            href={isAuthenticated ? "/dashboard" : "/"}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-400" />
            <span>{isAuthenticated ? "Back to Live Call & Booking Dashboard" : "Back to Home"}</span>
          </a>

          <div className="flex items-center gap-3">
            {/* Dual Currency Toggle (USD $ / INR ₹) */}
            <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-1 flex text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-3 py-1 rounded-lg transition ${
                  currency === "USD" ? "bg-emerald-500 text-slate-950" : "text-slate-400"
                }`}
              >
                USD ($)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`px-3 py-1 rounded-lg transition ${
                  currency === "INR" ? "bg-emerald-500 text-slate-950" : "text-slate-400"
                }`}
              >
                INR (₹)
              </button>
            </div>

            <div className="flex items-center gap-2 bg-[#111827] border border-[#1F2937] px-3.5 py-1.5 rounded-lg text-xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-400">Status:</span>
              <span className="font-bold text-emerald-400">{activePlan}</span>
            </div>
          </div>
        </div>

        {!isAuthenticated && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-white">Account Required Before Payment</h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Please create a verified workspace or sign in first so your payment is linked to your account.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href={`/login?redirect=${encodeURIComponent(`/billing?plan=${selectedPlan}`)}`}
                className="px-4 py-2 rounded-xl border border-[#1F2937] bg-[#111827] text-xs font-bold text-white hover:border-slate-600"
              >
                Sign In
              </a>
              <a
                href={`/signup?redirect=${encodeURIComponent(`/billing?plan=${selectedPlan}`)}`}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold"
              >
                Sign Up First
              </a>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-black text-white">
            Choose &amp; Activate Your Zyntax AI Plan
          </h1>
          <p className="text-xs text-slate-400">
            Select USD ($) or INR (₹) checkout. Growth and Enterprise plans automatically unlock Zyntax AI vAdvance.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLANS.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlan(plan.id)}
                className={`text-left rounded-2xl p-6 border transition flex flex-col justify-between ${
                  isSelected
                    ? "bg-emerald-950/25 border-emerald-500 shadow-lg shadow-emerald-500/10"
                    : "bg-[#111827] border-[#1F2937] hover:border-slate-700"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base text-white">{plan.name}</span>
                    {plan.popular && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                        Popular
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-white">
                        {currency === "USD" ? plan.usdPrice : plan.inrPrice}
                      </span>
                      <span className="text-xs text-slate-400">/month</span>
                    </div>
                    <div className="text-[11px] font-mono text-cyan-400 mt-1">{plan.minutes}</div>
                    <div className="text-[11px] text-slate-400">{plan.overage}</div>
                  </div>

                  <p className="text-xs text-slate-400">{plan.desc}</p>

                  <ul className="space-y-2 pt-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`mt-5 py-2 rounded-lg text-center text-xs font-bold ${
                    isSelected
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-[#0B0F19] text-slate-300 border border-[#1F2937]"
                  }`}
                >
                  {isSelected ? "Selected ✓" : `Select ${plan.name}`}
                </div>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleActivatePlan}
          className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 md:p-8 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#1F2937]">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <span>Order Summary — {currentPlanObj.name} Tier ({currency})</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentPlanObj.minutes} • {currentPlanObj.overage} • Razorpay Secure Checkout
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-emerald-400 font-mono">
                {currentPriceLabel}/mo
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Verified Account Email</label>
              <input
                type="email"
                required
                readOnly={isAuthenticated}
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                placeholder="Sign in to auto-fill email"
                className="w-full bg-[#0B0F19] border border-[#1F2937] rounded-xl px-3.5 py-2.5 text-xs text-slate-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tax ID / GSTIN (Optional)</label>
              <input
                type="text"
                placeholder="Optional"
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {statusNote && (
            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs p-3.5 rounded-xl">
              {statusNote}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Razorpay Secure Checkout • Supports USD ($) &amp; INR (₹)</span>
            </div>

            {isAuthenticated ? (
              <button
                type="submit"
                disabled={activating}
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-8 py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                {activating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Redirecting to Razorpay...</span>
                  </>
                ) : (
                  <>
                    <ExternalLink className="w-4 h-4" />
                    <span>
                      Proceed to Payment — {currentPlanObj.name} ({currentPriceLabel}/mo)
                    </span>
                  </>
                )}
              </button>
            ) : (
              <a
                href={`/signup?redirect=${encodeURIComponent(`/billing?plan=${selectedPlan}`)}`}
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-8 py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>Sign Up / Sign In to Pay ({currentPriceLabel})</span>
              </a>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0F19] text-slate-400 p-10 text-xs">Loading plans...</div>
      }
    >
      <BillingContent />
    </Suspense>
  );
}

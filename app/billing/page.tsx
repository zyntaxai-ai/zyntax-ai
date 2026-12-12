"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { CheckCircle, ArrowLeft, ShieldCheck, CreditCard, Sparkles } from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

// Paste your live Stripe / Dodo / Lemon Squeezy checkout URLs here when ready:
const PAYMENT_LINKS: Record<string, string> = {
  "Solo Practice": "",
  "Multi-Chair Growth": "",
  "Dental Group / DSO": "",
};

const PLANS = [
  {
    name: "Solo Practice",
    price: 349,
    subtitle: "For single-doctor offices capturing missed & after-hours calls.",
    features: [
      "Up to 150 confirmed bookings/mo ($2.50/booking after cap)",
      "24/7 AI Voice Receptionist + Instant SMS Confirmations",
      "Two-Way Google Calendar, Outlook & Cal.com Sync",
    ],
  },
  {
    name: "Multi-Chair Growth",
    price: 599,
    popular: true,
    subtitle: "For busy practices adding inactive patient recalls & optional deposits.",
    features: [
      "Up to 500 confirmed bookings/mo ($2.50/booking after cap)",
      "Automated 6-Month Inactive Patient Recall Campaigns",
      "Optional Stripe Booking Deposits (Per Visit Type)",
      "Early Access to Dentrix & Open Dental Beta Sync",
    ],
  },
  {
    name: "Dental Group / DSO",
    price: 2499,
    subtitle: "For multi-location dental groups needing centralized routing.",
    features: [
      "Up to 2,500 confirmed bookings/mo across up to 10 locations",
      "Multi-Location Call Routing & Consolidated Console",
      "Custom Webhook & Priority PMS Integration Support",
    ],
  },
];

function BillingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [authReady, setAuthReady] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<string>("Multi-Chair Growth");
  const [submittingPlan, setSubmittingPlan] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const planFromUrl = searchParams.get("plan");
    if (planFromUrl) {
      setSelectedPlan(planFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/login?mode=signup&next=/billing");
      } else {
        setUserEmail(data.session.user.email || "");
        setAuthReady(true);
      }
    });
  }, [router]);

  const handleProceedPayment = async (planName: string, price: number) => {
    const directLink = PAYMENT_LINKS[planName];
    if (directLink) {
      window.location.assign(directLink);
      return;
    }

    setSelectedPlan(planName);
    setSubmittingPlan(planName);
    setStatusMessage(null);

    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: userEmail || "Clinic Account",
          email: userEmail || "billing@zyntax.ai",
          phone: "",
          niche: `Plan Checkout Request: ${planName} ($${price}/mo)`,
          message: `User requested checkout invoice link for ${planName} ($${price}/mo). Plan is NOT auto-activated until payment clears.`,
        }),
      });

      setStatusMessage(
        `Checkout request logged for "${planName}" ($${price}/mo). Your plan remains Inactive until payment is completed via the invoice link sent to ${userEmail || "your email"}.`
      );
    } catch {
      setStatusMessage(
        `Selected "${planName}" ($${price}/mo). Contact zyntaxai@gmail.com to complete payment activation.`
      );
    } finally {
      setSubmittingPlan(null);
    }
  };

  if (!authReady) {
    return (
      <div className="py-24 text-center text-sm text-slate-400">
        Verifying your account before billing...
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center mb-12">
        <span className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>CURRENT PLAN STATUS: INACTIVE (FREE SANDBOX)</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-white mt-4">
          Activate a Monthly Clinic Plan
        </h1>
        <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto">
          Plans activate only after payment confirmation. No automatic charges.
        </p>
      </div>

      {statusMessage && (
        <div className="max-w-3xl mx-auto mb-10 p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs sm:text-sm font-medium text-center">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {PLANS.map((plan) => {
          const isSelected = selectedPlan === plan.name;
          return (
            <div
              key={plan.name}
              className={`bg-[#0b1118] rounded-3xl p-8 flex flex-col justify-between relative transition ${
                isSelected || plan.popular
                  ? "border-2 border-emerald-500 shadow-2xl shadow-emerald-500/15"
                  : "border border-slate-800"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 bg-emerald-500 text-black text-xs font-extrabold rounded-full">
                  MOST POPULAR
                </div>
              )}

              <div>
                <h2 className="text-xl font-bold text-white mb-1">{plan.name}</h2>
                <p className="text-xs text-slate-400 mb-6">{plan.subtitle}</p>
                <div className="text-4xl font-extrabold text-white mb-6">
                  ${plan.price.toLocaleString("en-US")}
                  <span className="text-sm font-normal text-slate-400"> /mo</span>
                </div>

                <ul className="space-y-3 text-sm text-slate-300 mb-8">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start space-x-2.5">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={submittingPlan === plan.name}
                onClick={() => handleProceedPayment(plan.name, plan.price)}
                className={`w-full py-3.5 rounded-xl font-bold text-sm transition flex items-center justify-center space-x-2 disabled:opacity-60 ${
                  isSelected || plan.popular
                    ? "bg-emerald-500 hover:bg-emerald-400 text-black"
                    : "bg-slate-800 hover:bg-slate-700 text-white"
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>
                  {submittingPlan === plan.name
                    ? "Requesting Checkout..."
                    : `Proceed to Checkout ($${plan.price}/mo)`}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-12 text-center text-xs text-slate-500 flex items-center justify-center space-x-2">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>256-bit Encrypted Checkout • Subscription activates only upon payment</span>
      </div>
    </main>
  );
}

export default function UnifiedBillingPage() {
  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans">
      <header className="border-b border-slate-800/80 bg-[#05080c]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-500/20">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-4 h-4 text-black"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 7h14L5 17h14" />
              </svg>
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">Zyntax AI</span>
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Closer Console</span>
          </Link>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="py-24 text-center text-sm text-slate-400">
            Loading billing plans...
          </div>
        }
      >
        <BillingContent />
      </Suspense>
    </div>
  );
}

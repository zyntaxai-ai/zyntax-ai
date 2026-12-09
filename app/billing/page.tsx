"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle, ArrowLeft, ShieldCheck, CreditCard, Sparkles } from "lucide-react";

// Jab aap new Stripe/Razorpay payment links banayein, bas yahan URL paste kar dein:
const PAYMENT_LINKS: Record<string, string> = {
  "Single Clinic Closer": "", // e.g. "https://buy.stripe.com/..."
  "Multi-Chair Revenue Engine": "", // e.g. "https://buy.stripe.com/..."
  "Dental Chain & Enterprise": "", // e.g. "https://buy.stripe.com/..."
};

const PLANS = [
  {
    name: "Single Clinic Closer",
    price: 349,
    subtitle: "Ideal for solo dental practices & boutique clinics.",
    features: [
      "Up to 150 Confirmed Patient Bookings /mo",
      "Smart Lead Closer (24/7 Voice + SMS/WhatsApp)",
      "Google Calendar & Dentrix Basic Sync",
      "7-Day Free Pilot Included",
    ],
  },
  {
    name: "Multi-Chair Revenue Engine",
    price: 599,
    popular: true,
    subtitle: "Full deposit collection, recall automation & EHR sync.",
    features: [
      "Up to 500 Confirmed Bookings + Recall Campaigns",
      "In-Call Deposit Links (Stripe & Razorpay)",
      "Two-Way Dentrix, Open Dental & Practo Sync",
      "Self-Learning Weekly Question Trainer",
    ],
  },
  {
    name: "Dental Chain & Enterprise",
    price: 2499,
    subtitle: "For 5–100+ branch dental chains & hospital networks.",
    features: [
      "Unlimited Branch Routing & Chair Bookings",
      "Omni-Channel System (Voice + SMS + WhatsApp + Web)",
      "HIPAA BAA, SOC2 & Custom EHR APIs",
      "Dedicated Forward-Deployed Engineer",
    ],
  },
];

function BillingContent() {
  const searchParams = useSearchParams();
  const [selectedPlan, setSelectedPlan] = useState<string>("Multi-Chair Revenue Engine");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const planFromUrl = searchParams.get("plan");
    if (planFromUrl) {
      setSelectedPlan(planFromUrl);
    }
  }, [searchParams]);

  const handleProceedPayment = (planName: string, price: number) => {
    const directLink = PAYMENT_LINKS[planName];
    if (directLink) {
      window.location.href = directLink;
      return;
    }

    setSelectedPlan(planName);
    setStatusMessage(
      `7-Day Free Pilot reserved for "${planName}" ($${price}/mo). Once you attach your Stripe/Razorpay payment link in PAYMENT_LINKS, clicking this button will open checkout directly.`
    );
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center mb-12">
        <span className="inline-flex items-center space-x-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>UNIFIED OUTCOME BILLING • 7-DAY FREE PILOT</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-white mt-4">
          Select Your Clinic Revenue Plan
        </h1>
        <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto">
          Zero charge today. Start your 7-day pilot and pay only for confirmed chairs—no
          per-minute billing.
        </p>
      </div>

      {statusMessage && (
        <div className="max-w-3xl mx-auto mb-10 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-medium text-center">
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
                    <li key={idx} className="flex items-center space-x-2.5">
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleProceedPayment(plan.name, plan.price)}
                className={`w-full py-3.5 rounded-xl font-bold text-sm transition flex items-center justify-center space-x-2 ${
                  isSelected || plan.popular
                    ? "bg-emerald-500 hover:bg-emerald-400 text-black"
                    : "bg-slate-800 hover:bg-slate-700 text-white"
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Activate {plan.name}</span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-12 text-center text-xs text-slate-500 flex items-center justify-center space-x-2">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>256-bit Encrypted Checkout • Cancel anytime during your 7-day free pilot</span>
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

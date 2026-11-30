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
  Zap,
  ExternalLink
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: 199,
    inrPrice: "₹16,500",
    minutes: "300 AI voice minutes / mo",
    overage: "$0.35 / extra AI minute",
    paymentUrl: " https://rzp.io/rzp/r53gPMW ",
    desc: "Ideal for solo practitioners & boutique offices",
    features: [
      "24/7 AI Voice Receptionist",
      "Automated Call-Recording Disclosure",
      "300 included AI voice minutes / month",
      "$0.35/min overage rate thereafter",
      "Real-time Telemetry Dashboard"
    ]
  },
  {
    id: "growth",
    name: "Growth",
    price: 299,https:
    inrPrice: "₹24,900",
    minutes: "1,000 AI voice minutes / mo",
    overage: "$0.28 / extra AI minute",
    popular: true,
    paymentUrl: " https://rzp.io/rzp/3eQDS7V ",
    desc: "Built for busy clinics, brokerages & growing teams",
    features: [
      "Unlimited Concurrent Inbound Calls",
      "Calendar & CRM Webhook Integration",
      "1,000 included AI voice minutes / month",
      "$0.28/min overage rate thereafter",
      "Instant Human Takeover Toggle"
    ]
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 599,
    inrPrice: "₹49,900",
    minutes: "3,000 AI voice minutes / mo",
    overage: "$0.22 / extra AI minute",
    paymentUrl: " https://rzp.io/rzp/w3BVMlv ",
    desc: "For multi-location networks & high-volume desks",
    features: [
      "Dedicated Twilio SIP Trunking",
      "Custom Neural Voice & Multi-Language",
      "3,000 included AI voice minutes / month",
      "$0.22/min overage rate thereafter",
      "Priority Engineer Support"
    ]
  }
];

function BillingContent() {
  const searchParams = useSearchParams();
  const initialPlan = searchParams.get("plan") || "growth";

  const [selectedPlan, setSelectedPlan] = useState<string>(initialPlan);
  const [activePlan, setActivePlan] = useState<string>("14-Day Free Pilot");
  const [activating, setActivating] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");

  useEffect(() => {
    async function loadUserPlan() {
      const savedPlan = localStorage.getItem("zyntax_active_plan");
      if (savedPlan) setActivePlan(savedPlan);

      if (isSupabaseConfigured && supabase) {
        const {
          data: { user }
        } = await supabase.auth.getUser();
        if (user?.email) {
          setBillingEmail(user.email);
        }
      }
    }
    loadUserPlan();
  }, []);

  const handleActivatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setActivating(true);
    setSuccessMsg("");

    const chosen = PLANS.find((p) => p.id === selectedPlan) || PLANS[1];

    try {
      localStorage.setItem("zyntax_active_plan", `${chosen.name} ($${chosen.price}/mo)`);

      if (isSupabaseConfigured && supabase) {
        const {
          data: { user }
        } = await supabase.auth.getUser();
        if (user) {
          await supabase
            .from("tenants")
            .update({ plan_tier: chosen.id })
            .eq("user_id", user.id);
        }
      }

      if (chosen.paymentUrl) {
        window.location.href = chosen.paymentUrl;
        return;
      }

      setActivePlan(`${chosen.name} ($${chosen.price}/mo)`);
      setSuccessMsg(
        `${chosen.name} Plan activated! Includes ${chosen.minutes} (${chosen.overage}).`
      );
    } finally {
      setActivating(false);
    }
  };

  const currentPlanObj = PLANS.find((p) => p.id === selectedPlan) || PLANS[1];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F2937] pb-5">
          <a
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-400" />
            <span>Back to Telemetry Dashboard</span>
          </a>

          <div className="flex items-center gap-3">
            <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-1 flex text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-2.5 py-1 rounded ${
                  currency === "USD" ? "bg-emerald-500 text-slate-950" : "text-slate-400"
                }`}
              >
                USD ($)
              </button>
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`px-2.5 py-1 rounded ${
                  currency === "INR" ? "bg-emerald-500 text-slate-950" : "text-slate-400"
                }`}
              >
                INR (₹)
              </button>
            </div>

            <div className="flex items-center gap-2 bg-[#111827] border border-[#1F2937] px-3.5 py-1.5 rounded-lg text-xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-400">Active:</span>
              <span className="font-bold text-emerald-400">{activePlan}</span>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-black text-white">
            Choose &amp; Activate Your Zyntax AI Plan
          </h1>
          <p className="text-xs text-slate-400">
            Every plan includes a 14-day pilot period and transparent per-minute overage rates with no hidden telephony markups.
          </p>
        </div>

        {/* Plan Selector Cards */}
        <div className="grid md:grid-cols-3 gap-5">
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
                        {currency === "USD" ? `$${plan.price}` : plan.inrPrice}
                      </span>
                      <span className="text-xs text-slate-400">/month</span>
                    </div>
                    <div className="text-[11px] font-mono text-cyan-400 mt-1">{plan.overage}</div>
                  </div>

                  <p className="text-xs text-slate-400">{plan.desc}</p>

                  <ul className="space-y-2 pt-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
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

        {/* Instant Checkout / Activation Box */}
        <form
          onSubmit={handleActivatePlan}
          className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 md:p-8 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#1F2937]">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-400" />
                <span>Order Summary — {currentPlanObj.name} Tier</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                14-day pilot guarantee • {currentPlanObj.overage} • Cancel anytime
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-black text-emerald-400 font-mono">
                {currency === "USD"
                  ? `$${currentPlanObj.price}/mo`
                  : `${currentPlanObj.inrPrice}/mo`}
              </div>
              <div className="text-[11px] text-slate-500">{currentPlanObj.minutes}</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Billing Email</label>
              <input
                type="email"
                required
                value={billingEmail}
                onChange={(e) => setBillingEmail(e.target.value)}
                placeholder="founder@company.com"
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">GSTIN / Tax ID (Optional)</label>
              <input
                type="text"
                placeholder="23AAAAA0000A1Z5 (Optional)"
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs p-3.5 rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>TLS encrypted workspace provisioning • Instant activation</span>
            </div>

            <button
              type="submit"
              disabled={activating}
              className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-8 py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              {activating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  {currentPlanObj.paymentUrl ? (
                    <ExternalLink className="w-4 h-4" />
                  ) : (
                    <Zap className="w-4 h-4" />
                  )}
                  <span>
                    {currentPlanObj.paymentUrl ? "Proceed to Payment" : "Activate"}{" "}
                    {currentPlanObj.name} (
                    {currency === "USD" ? `$${currentPlanObj.price}` : currentPlanObj.inrPrice}/mo)
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B0F19] text-slate-400 p-10 text-xs">Loading plans...</div>}>
      <BillingContent />
    </Suspense>
  );
}

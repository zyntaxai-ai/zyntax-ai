"use client";

import React, { useState, useEffect } from "react";
import {
  PhoneCall,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Loader2,
  Stethoscope,
  Building2,
  MessageSquare,
  CalendarCheck,
  Zap,
  AlertTriangle,
  LayoutDashboard,
  LogOut
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function HomePage() {
  const [demoNiche, setDemoNiche] = useState<"dental" | "realestate">("dental");
  const [demoLang, setDemoLang] = useState<"hinglish" | "english">("hinglish");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [calling, setCalling] = useState(false);
  const [callStatus, setCallStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const [missedCalls, setMissedCalls] = useState(35);
  const [clientValue, setClientValue] = useState(15000);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session }
        } = await supabase.auth.getSession();
        if (session?.user) {
          setIsLoggedIn(true);
          return;
        }
      }
      if (localStorage.getItem("zyntax_user")) {
        setIsLoggedIn(true);
      }
    }
    checkAuth();
  }, []);

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem("zyntax_user");
    localStorage.removeItem("zyntax_active_plan");
    setIsLoggedIn(false);
    window.location.href = "/";
  };

  const handleClaimPilot = () => {
    if (!isLoggedIn) {
      window.location.href = "/signup?plan=pilot";
      return;
    }
    localStorage.setItem("zyntax_active_plan", "7-Day Free Pilot (Active)");
    window.location.href = "/dashboard?pilot=activated";
  };

  const handleDemoCall = async (e: React.FormEvent) => {
    e.preventDefault();
    setCallStatus(null);

    if (!consent) {
      setCallStatus({
        ok: false,
        msg: "Please tick the consent box to receive the automated demo call."
      });
      return;
    }

    setCalling(true);
    try {
      const res = await fetch("/api/telephony/outbound", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: phone.trim(),
          consent: true,
          niche: demoNiche,
          language: demoLang
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setCallStatus({ ok: false, msg: data.error || "Failed to place demo call." });
      } else {
        setCallStatus({
          ok: true,
          msg:
            demoNiche === "dental"
              ? "Dental Emergency & Booking Demo call initiated! Answer your phone in 5–10 seconds."
              : "Real Estate Buyer Qualification Demo call initiated! Answer your phone in 5–10 seconds."
        });
      }
    } catch {
      setCallStatus({ ok: false, msg: "Network error while triggering call." });
    } finally {
      setCalling(false);
    }
  };

  const recoveredRevenue = Math.round(missedCalls * 0.45 * clientValue);

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col">
      {/* Inline Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#1F2937] bg-[#0B0F19]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center space-x-2.5">
            <img
              src="/logo.png"
              alt="Zyntax AI"
              className="w-8 h-8 rounded-lg object-cover border border-cyan-500/40"
            />
            <span className="font-extrabold text-base tracking-tight text-white">Zyntax AI</span>
          </a>

          <nav className="hidden md:flex items-center space-x-7 text-xs font-medium text-slate-300">
            <a href="/#demo" className="hover:text-white transition">
              Live Voice Demo
            </a>
            <a href="/#calculator" className="hover:text-white transition">
              ROI Calculator
            </a>
            <a href="/#pricing" className="hover:text-white transition">
              Pricing
            </a>
            <a href="/about" className="hover:text-white transition">
              About
            </a>
            <a href="/contact" className="hover:text-white transition">
              Contact
            </a>
          </nav>

          <div className="flex items-center space-x-3">
            {isLoggedIn ? (
              <>
                <a
                  href="/dashboard"
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-lg transition inline-flex items-center gap-1.5"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Dashboard</span>
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-semibold text-slate-400 hover:text-rose-400 px-2.5 py-2 rounded-lg border border-[#1F2937] transition inline-flex items-center gap-1"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <a
                  href="/login"
                  className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-2 transition"
                >
                  Sign In
                </a>
                <a
                  href="/signup?plan=pilot"
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-lg transition"
                >
                  Start 7-Day Free Pilot
                </a>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-5 pt-14 pb-20 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hinglish &amp; English AI Closer • 7-Day Free Pilot</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
              Not Just a Receptionist—An{" "}
              <span className="text-emerald-400">AI Closer</span> That Books Chairs &amp; Site Visits.
            </h1>

            <p className="text-sm text-slate-400 leading-relaxed max-w-xl">
              Stop losing high-value patients and property buyers to missed calls or slow follow-ups. Zyntax AI qualifies leads in natural Hinglish &amp; English, triggers instant WhatsApp/SMS brochures, and locks calendar appointments 24/7.
            </p>

            {/* Quick Niche Value Pills */}
            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                  <Stethoscope className="w-4 h-4" />
                  <span>For Dental Clinics</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Emergency pain triage, instant slot booking &amp; 6-month recall follow-ups.
                </p>
              </div>

              <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <Building2 className="w-4 h-4" />
                  <span>For Real Estate Teams</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  10-sec Speed-to-Lead, budget qualification, Hot Lead tags &amp; site visit booking.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleClaimPilot}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-xs transition inline-flex items-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <span>
                  {isLoggedIn ? "Activate 7-Day Free Pilot Now" : "Start 7-Day Free Pilot"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#pricing"
                className="px-6 py-3.5 rounded-xl border border-[#1F2937] bg-[#111827] hover:border-slate-600 text-xs font-bold text-white transition"
              >
                View Plans (INR)
              </a>
            </div>
          </div>

          {/* Dual Niche Live Outbound Demo Card */}
          <div id="demo" className="bg-[#111827] border border-[#1F2937] rounded-2xl p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Test Live AI Closer on Your Phone</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pick a use-case below and hear how Zyntax AI qualifies &amp; books
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <PhoneCall className="w-5 h-5 text-emerald-400" />
              </div>
            </div>

            {/* Niche Demo Selector */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDemoNiche("dental")}
                className={`p-3 rounded-xl border text-left transition ${
                  demoNiche === "dental"
                    ? "bg-cyan-950/40 border-cyan-500 text-white"
                    : "bg-[#0B0F19] border-[#1F2937] text-slate-400 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Stethoscope className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Dental Clinic Demo</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  Emergency triage &amp; slot booking
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDemoNiche("realestate")}
                className={`p-3 rounded-xl border text-left transition ${
                  demoNiche === "realestate"
                    ? "bg-emerald-950/40 border-emerald-500 text-white"
                    : "bg-[#0B0F19] border-[#1F2937] text-slate-400 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Real Estate Demo</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  Budget check &amp; site visit booking
                </div>
              </button>
            </div>

            {/* Language Selector */}
            <div className="flex items-center justify-between bg-[#0B0F19] border border-[#1F2937] rounded-xl px-3.5 py-2">
              <span className="text-[11px] text-slate-400">Voice Conversation Style:</span>
              <div className="flex gap-1.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setDemoLang("hinglish")}
                  className={`px-2.5 py-1 rounded-lg ${
                    demoLang === "hinglish"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Hinglish (Hindi + Eng)
                </button>
                <button
                  type="button"
                  onClick={() => setDemoLang("english")}
                  className={`px-2.5 py-1 rounded-lg ${
                    demoLang === "english"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <form onSubmit={handleDemoCall} className="space-y-4">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Your Phone Number (with country code)
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919876543210"
                  className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2.5 text-[11px] text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 accent-emerald-500"
                />
                <span>
                  I consent to receive an automated AI demo call from Zyntax AI. All demo calls include a standard recording disclosure.
                </span>
              </label>

              {callStatus && (
                <div
                  className={`text-xs p-3 rounded-xl border ${
                    callStatus.ok
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                  }`}
                >
                  {callStatus.msg}
                </div>
              )}

              <button
                type="submit"
                disabled={calling}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2"
              >
                {calling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Dialing Your Phone...</span>
                  </>
                ) : (
                  <>
                    <PhoneCall className="w-4 h-4" />
                    <span>
                      {demoNiche === "dental"
                        ? "Hear Dental Emergency & Booking Demo"
                        : "Hear Real Estate Buyer Qualification Demo"}
                    </span>
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Specialized Niche Playbooks */}
        <section className="border-t border-[#1F2937] bg-[#0D1322] py-16">
          <div className="max-w-6xl mx-auto px-5 space-y-10">
            <div className="text-center space-y-2">
              <h2 className="text-2xl md:text-3xl font-black text-white">
                Built to Solve Your Industry&apos;s Biggest Revenue Leaks
              </h2>
              <p className="text-xs text-slate-400">
                Dedicated AI workflows tailored for Dental Clinics and Real Estate Brokerages
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Dental Clinic Card */}
              <div className="bg-[#111827] border border-cyan-500/30 rounded-2xl p-7 space-y-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                    <Stethoscope className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Clinic Growth Assistant</h3>
                    <p className="text-[11px] text-cyan-400">For Dental &amp; Specialty Clinics</p>
                  </div>
                </div>

                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Emergency Triage &amp; Priority Alert:</strong> Detects severe toothache or swelling and sends instant priority alerts so urgent cases never go to another clinic.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CalendarCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">6-Month Recall &amp; Follow-Up AI:</strong> Automatically reaches out to past patients due for scaling, root canal follow-ups, or checkups to fill empty chairs.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Zero No-Show Reminders:</strong> Sends automated Google Maps location pins and 2-hour pre-visit reminders.
                    </span>
                  </li>
                </ul>

                <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-3.5 text-[11px] text-slate-300">
                  <span className="text-cyan-400 font-bold">ROI Benchmark:</span> Recovering just{" "}
                  <strong className="text-white">1 Root Canal or Implant case</strong> covers your entire monthly subscription.
                </div>
              </div>

              {/* Real Estate Card */}
              <div className="bg-[#111827] border border-emerald-500/30 rounded-2xl p-7 space-y-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">Real Estate Lead Closer</h3>
                    <p className="text-[11px] text-emerald-400">For Realtors, Builders &amp; Brokerages</p>
                  </div>
                </div>

                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <Zap className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">10-Second Speed-to-Lead:</strong> Calls portal inquiries (99acres, MagicBricks, Meta Ads) within seconds while the buyer is still browsing.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Smart Budget &amp; Timeline Qualification:</strong> Asks Buy/Rent, Budget range, and shifting timeline—tagging serious buyers as <strong className="text-emerald-400">Hot Leads</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CalendarCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Instant Brochure &amp; Site Visit Scheduler:</strong> Dispatches property PDF brochures + location pin and locks weekend site visits automatically.
                    </span>
                  </li>
                </ul>

                <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-3.5 text-[11px] text-slate-300">
                  <span className="text-emerald-400 font-bold">ROI Benchmark:</span> Closing just{" "}
                  <strong className="text-white">1 property deal</strong> pays for your entire year of Zyntax AI.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ROI Calculator */}
        <section id="calculator" className="border-t border-[#1F2937] bg-[#0B0F19] py-16">
          <div className="max-w-5xl mx-auto px-5 space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black text-white">Calculate Your Recovered Revenue</h2>
              <p className="text-xs text-slate-400">
                Estimate monthly pipeline recovered by qualifying and booking missed leads automatically
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 bg-[#111827] border border-[#1F2937] rounded-2xl p-7 items-center">
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-400">Missed Calls / Unanswered Leads Per Month</span>
                    <span className="font-bold text-white">{missedCalls} leads</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={200}
                    value={missedCalls}
                    onChange={(e) => setMissedCalls(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-400">Average Treatment / Commission Value (₹)</span>
                    <span className="font-bold text-white">₹{clientValue.toLocaleString("en-IN")}</span>
                  </div>
                  <input
                    type="range"
                    min={2000}
                    max={100000}
                    step={1000}
                    value={clientValue}
                    onChange={(e) => setClientValue(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              <div className="bg-[#0B0F19] border border-emerald-500/30 rounded-2xl p-6 text-center space-y-2">
                <div className="text-xs text-slate-400">Estimated Monthly Recovered Revenue</div>
                <div className="text-3xl font-black text-emerald-400 font-mono">
                  ₹{recoveredRevenue.toLocaleString("en-IN")}/mo
                </div>
                <p className="text-[11px] text-slate-500">
                  Based on a 45% qualified booking rate on recovered inbound &amp; speed-to-lead calls
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="border-t border-[#1F2937] bg-[#0D1322] py-20">
          <div className="max-w-6xl mx-auto px-5 space-y-10">
            <div className="text-center space-y-2">
              <h2 className="text-2xl md:text-3xl font-black text-white">
                Start With a 7-Day Free Pilot
              </h2>
              <p className="text-xs text-slate-400">
                Test Zyntax AI free for 7 days, then continue on a transparent monthly INR plan.
              </p>
            </div>

            {/* 7-Day Free Pilot Highlight Banner */}
            <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                  Limited Pilot Onboarding
                </div>
                <h3 className="text-lg font-black text-white">
                  7-Day Free Pilot — ₹0 Due Today
                </h3>
                <p className="text-xs text-slate-300">
                  Includes Hinglish &amp; English AI voice triage, lead qualification tags, and call-recording compliance setup.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClaimPilot}
                className="w-full md:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-xs transition inline-flex items-center justify-center gap-2 shrink-0"
              >
                <span>Claim Pilot Spot (7 Days Free)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Paid Plans */}
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  id: "starter",
                  name: "Starter",
                  price: "₹16,500",
                  minutes: "300 AI voice minutes / mo",
                  overage: "₹29 / extra minute",
                  features: [
                    "24/7 Hinglish & English AI Receptionist",
                    "Dental Triage or Real Estate Qualification",
                    "Automated SMS & Location Follow-up",
                    "Real-time Closer Telemetry Dashboard"
                  ]
                },
                {
                  id: "growth",
                  name: "Growth",
                  price: "₹24,900",
                  popular: true,
                  minutes: "1,000 AI voice minutes / mo",
                  overage: "₹23 / extra minute",
                  features: [
                    "Unlimited Concurrent Inbound & Outbound Calls",
                    "6-Month Recall & 10-Sec Speed-to-Lead",
                    "Calendar & CRM Webhook Sync",
                    "Instant Human Takeover Toggle"
                  ]
                },
                {
                  id: "enterprise",
                  name: "Enterprise",
                  price: "₹49,900",
                  minutes: "3,000 AI voice minutes / mo",
                  overage: "₹18 / extra minute",
                  features: [
                    "Dedicated Twilio SIP Trunking",
                    "Multi-Branch Clinic / Brokerage Routing",
                    "Custom Voice & Brochure Automation",
                    "Priority Engineer Onboarding"
                  ]
                }
              ].map((tier) => (
                <div
                  key={tier.id}
                  className={`rounded-2xl p-6 border flex flex-col justify-between space-y-6 ${
                    tier.popular
                      ? "bg-[#111827] border-emerald-500 shadow-xl shadow-emerald-500/10"
                      : "bg-[#111827] border-[#1F2937]"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-base text-white">{tier.name}</span>
                      {tier.popular && (
                        <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                          Most Popular
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="text-3xl font-black text-white">
                        {tier.price}
                        <span className="text-xs font-normal text-slate-400">/mo</span>
                      </div>
                      <div className="text-[11px] font-mono text-cyan-400 mt-1">
                        {tier.minutes} • {tier.overage}
                      </div>
                    </div>

                    <ul className="space-y-2.5 pt-2">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={
                      isLoggedIn
                        ? `/billing?plan=${tier.id}`
                        : `/signup?redirect=${encodeURIComponent(`/billing?plan=${tier.id}`)}`
                    }
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs text-center transition block"
                  >
                    {isLoggedIn ? `Choose ${tier.name}` : `Sign Up for ${tier.name}`}
                  </a>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>All payments processed securely in INR via Razorpay after account verification.</span>
            </div>
          </div>
        </section>
      </main>

      {/* Inline Footer */}
      <footer className="border-t border-[#1F2937] bg-[#0B0F19] py-10">
        <div className="max-w-7xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <img
              src="/logo.png"
              alt="Zyntax AI"
              className="w-6 h-6 rounded object-cover border border-cyan-500/40"
            />
            <span className="font-bold text-white">Zyntax AI</span>
            <span>• Automated Voice Triage &amp; Lead Closer</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <a href="/about" className="hover:text-white transition">
              About
            </a>
            <a href="/contact" className="hover:text-white transition">
              Contact
            </a>
            <a href="/privacy" className="hover:text-white transition">
              Privacy Policy
            </a>
            <a href="/terms" className="hover:text-white transition">
              Terms of Service
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  PhoneCall,
  Calculator,
  CreditCard,
  LayoutDashboard,
  MoreVertical,
  LogOut,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  PhoneForwarded,
  Loader2,
  Stethoscope,
  Building2,
  Briefcase,
  ChevronDown,
  ShieldCheck
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

type NicheType = "dental" | "realestate" | "consulting";

export default function HomePage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Real Call Scenario state
  const [selectedNiche, setSelectedNiche] = useState<NicheType>("dental");
  const [demoPhone, setDemoPhone] = useState("");
  const [calling, setCalling] = useState(false);
  const [callStatus, setCallStatus] = useState<{ ok: boolean; text: string } | null>(null);

  // ROI Calculator state
  const [missedCallsPerWeek, setMissedCallsPerWeek] = useState(18);
  const [avgCaseValue, setAvgCaseValue] = useState(350);

  useEffect(() => {
    async function checkSession() {
      try {
        if (isSupabaseConfigured && supabase) {
          const {
            data: { session }
          } = await supabase.auth.getSession();
          if (session?.user) {
            setUserEmail(session.user.email || "Active Member");
            setCheckingAuth(false);
            return;
          }
        }
        const localUser = localStorage.getItem("zyntax_user");
        if (localUser) {
          const parsed = JSON.parse(localUser);
          setUserEmail(parsed.email || "Active Member");
        }
      } finally {
        setCheckingAuth(false);
      }
    }

    checkSession();

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem("zyntax_user");
    setUserEmail(null);
    setMenuOpen(false);
    window.location.href = "/";
  };

  const handleTriggerLiveCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoPhone.trim()) return;
    setCalling(true);
    setCallStatus(null);

    try {
      const res = await fetch("/api/telephony/outbound", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: demoPhone,
          niche: selectedNiche
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCallStatus({ ok: true, text: data.message || `Calling ${demoPhone} now!` });
      } else {
        setCallStatus({
          ok: false,
          text: data.error || data.message || "Could not connect call. Verify number in Twilio."
        });
      }
    } catch {
      setCallStatus({ ok: false, text: "Network error triggering test call." });
    } finally {
      setCalling(false);
    }
  };

  const monthlyLostRevenue = Math.round(missedCallsPerWeek * 4.3 * avgCaseValue * 0.35);

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-emerald-500/30">
      {/* Top Navigation with Logo + Three-Dot Dropdown */}
      <header className="sticky top-0 z-50 bg-[#0B0F19]/90 backdrop-blur-md border-b border-[#1F2937]">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          {/* Brand Logo (Clicking opens quick menu or scrolls top) */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center space-x-2.5 group focus:outline-none"
              title="Open Workspace Menu"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500 flex items-center justify-center font-black text-emerald-400 group-hover:bg-emerald-500 group-hover:text-slate-950 transition">
                Z
              </div>
              <span className="font-extrabold text-base tracking-tight text-white">Zyntax AI</span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  menuOpen ? "rotate-180 text-emerald-400" : ""
                }`}
              />
            </button>
          </div>

          {/* Right Controls: Direct Dashboard Button (when logged in) + Three-Dot Menu */}
          <div className="flex items-center gap-3 relative" ref={menuRef}>
            {!checkingAuth && userEmail ? (
              <a
                href="/dashboard"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 rounded-lg text-xs flex items-center gap-2 transition shadow-lg shadow-emerald-500/20"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Open Dashboard</span>
              </a>
            ) : (
              !checkingAuth && (
                <a
                  href="/signup"
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5 transition"
                >
                  <span>Start Free Pilot</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )
            )}

            {/* Three-Dot Action Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Navigation Menu"
              className="w-9 h-9 rounded-lg bg-[#111827] hover:bg-[#1F2937] border border-[#1F2937] flex items-center justify-center text-slate-300 hover:text-white transition"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {/* Dropdown Menu */}
            {menuOpen && (
              <div className="absolute right-0 top-12 w-60 bg-[#111827] border border-[#1F2937] rounded-xl shadow-2xl py-2 z-50">
                {userEmail && (
                  <div className="px-4 py-2.5 border-b border-[#1F2937] mb-1">
                    <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">
                      Signed In
                    </div>
                    <div className="text-xs text-slate-300 truncate">{userEmail}</div>
                  </div>
                )}

                <a
                  href="#real-call-scenario"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-xs text-slate-200 hover:bg-[#1F2937] transition"
                >
                  <PhoneCall className="w-4 h-4 text-emerald-400" />
                  <span>Real Call Scenario</span>
                </a>

                <a
                  href="#roi-calculator"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-xs text-slate-200 hover:bg-[#1F2937] transition"
                >
                  <Calculator className="w-4 h-4 text-cyan-400" />
                  <span>ROI Calculator</span>
                </a>

                <a
                  href="#pricing"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-xs text-slate-200 hover:bg-[#1F2937] transition"
                >
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <span>Pricing Plans</span>
                </a>

                <div className="my-1.5 border-t border-[#1F2937]"></div>

                {userEmail ? (
                  <>
                    <a
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-emerald-400 hover:bg-[#1F2937] transition"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Live Telemetry Dashboard</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-rose-400 hover:bg-[#1F2937] transition text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <a
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-emerald-400 hover:bg-[#1F2937] transition"
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span>Sign In to Workspace</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content: Focused Only on Real Call Scenario, ROI Calculator & Pricing */}
      <main className="max-w-6xl mx-auto px-5 py-12 space-y-20">
        {/* Section 1: Real Call Scenario (Live AI Demo) */}
        <section id="real-call-scenario" className="scroll-mt-24 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real Call Scenario • Live Voice AI</span>
            </span>
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
              Test Zyntax AI on Your Own Phone
            </h1>
            <p className="text-xs md:text-sm text-slate-400">
              Pick an industry persona below and enter your phone number to receive a live AI triage call in under 5 seconds.
            </p>
          </div>

          <div className="max-w-2xl mx-auto bg-[#111827] border border-[#1F2937] rounded-2xl p-6 md:p-8 shadow-2xl space-y-6">
            {/* Industry Selector */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: "dental" as NicheType, label: "Dental Clinic", icon: Stethoscope },
                { id: "realestate" as NicheType, label: "Real Estate", icon: Building2 },
                { id: "consulting" as NicheType, label: "Consulting", icon: Briefcase }
              ].map((item) => {
                const Icon = item.icon;
                const active = selectedNiche === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedNiche(item.id)}
                    className={`p-3.5 rounded-xl border text-center transition flex flex-col items-center gap-2 ${
                      active
                        ? "border-emerald-500 bg-emerald-500/10 text-white"
                        : "border-[#1F2937] bg-[#0B0F19] text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? "text-emerald-400" : "text-slate-500"}`} />
                    <span className="text-xs font-bold">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Live Call Trigger Form */}
            <form onSubmit={handleTriggerLiveCall} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Enter Your Mobile Number (with Country Code, e.g. +91 or +1)
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="tel"
                    required
                    value={demoPhone}
                    onChange={(e) => setDemoPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="flex-1 bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-4 py-3 text-sm text-white font-mono focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={calling}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                  >
                    {calling ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <PhoneForwarded className="w-4 h-4" />
                    )}
                    <span>{calling ? "Dialing..." : "Test Live AI Call"}</span>
                  </button>
                </div>
              </div>

              {callStatus && (
                <div
                  className={`p-3.5 rounded-xl text-xs border ${
                    callStatus.ok
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                      : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                  }`}
                >
                  {callStatus.text}
                </div>
              )}
            </form>
          </div>
        </section>

        {/* Section 2: Missed-Call ROI Calculator */}
        <section id="roi-calculator" className="scroll-mt-24 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider">
              Interactive Revenue Leak Audit
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              Missed-Call ROI Calculator
            </h2>
          </div>

          <div className="max-w-3xl mx-auto bg-[#111827] border border-[#1F2937] rounded-2xl p-6 md:p-8 grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-400">Missed Calls Per Week</span>
                  <span className="font-mono font-bold text-white">{missedCallsPerWeek} calls</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={100}
                  value={missedCallsPerWeek}
                  onChange={(e) => setMissedCallsPerWeek(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-400">Average Client / Case Value</span>
                  <span className="font-mono font-bold text-white">${avgCaseValue.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={5000}
                  step={50}
                  value={avgCaseValue}
                  onChange={(e) => setAvgCaseValue(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>

            <div className="bg-[#0B0F19] border border-emerald-500/30 rounded-xl p-6 text-center space-y-2">
              <div className="text-xs uppercase tracking-wider text-slate-400">
                Recoverable Monthly Revenue
              </div>
              <div className="text-4xl font-black text-emerald-400 font-mono">
                ${monthlyLostRevenue.toLocaleString()}
              </div>
              <p className="text-[11px] text-slate-500">
                Based on 35% conservative conversion of intercepted calls
              </p>
            </div>
          </div>
        </section>

        {/* Section 3: Pricing Plans */}
        <section id="pricing" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">
              Transparent SaaS Tiers
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              Simple, Predictable Pricing
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Starter",
                price: "$199",
                desc: "For solo clinics & boutique practices",
                features: ["24/7 AI Voice Receptionist", "Instant Missed-Call SMS", "Up to 300 AI minutes/mo"]
              },
              {
                name: "Growth",
                price: "$299",
                popular: true,
                desc: "For high-volume teams & multi-agent desks",
                features: [
                  "Unlimited Concurrent Calls",
                  "Direct Calendar & CRM Sync",
                  "Custom Niche Triage Scripts",
                  "Up to 1,000 AI minutes/mo"
                ]
              },
              {
                name: "Scale",
                price: "$599",
                desc: "For multi-location groups & enterprises",
                features: [
                  "Dedicated Twilio SIP Trunking",
                  "Custom Voice Cloning & API",
                  "Priority 24/7 Engineer Support"
                ]
              }
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 border flex flex-col justify-between ${
                  plan.popular
                    ? "bg-gradient-to-b from-emerald-950/30 to-[#111827] border-emerald-500"
                    : "bg-[#111827] border-[#1F2937]"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-white">{plan.name}</h3>
                    {plan.popular && (
                      <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">{plan.price}</span>
                    <span className="text-xs text-slate-400">/month</span>
                  </div>
                  <p className="text-xs text-slate-400">{plan.desc}</p>
                  <ul className="space-y-2.5 pt-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href={userEmail ? "/dashboard" : "/signup"}
                  className={`mt-6 w-full py-3 rounded-xl text-xs font-extrabold text-center block transition ${
                    plan.popular
                      ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                      : "bg-[#0B0F19] hover:bg-[#1F2937] text-white border border-[#1F2937]"
                  }`}
                >
                  {userEmail ? "Manage in Dashboard" : "Start 7-Day Free Pilot"}
                </a>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1F2937] py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Zyntax AI • Automated Lead-Retention &amp; Voice Triage Infrastructure</span>
      </footer>
    </div>
  );
}

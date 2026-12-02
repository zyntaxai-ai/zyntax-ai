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
  LogOut,
  Play,
  Square,
  Volume2,
  MoreVertical,
  ChevronDown,
  Lock,
  Mail
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import FloatingAiChat from "@/components/FloatingAiChat";

export default function HomePage() {
  const [demoNiche, setDemoNiche] = useState<"dental" | "realestate">("dental");
  const [demoLang, setDemoLang] = useState<"hinglish" | "english">("hinglish");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [calling, setCalling] = useState(false);
  const [callStatus, setCallStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  // Version switcher (Beta 2.0 vs vAdvance) & Three-dot menu
  const [versionMenuOpen, setVersionMenuOpen] = useState(false);
  const [threeDotOpen, setThreeDotOpen] = useState(false);
  const [selectedEngine, setSelectedEngine] = useState<"beta2" | "vadvance">("beta2");
  const [hasAdvanceAccess, setHasAdvanceAccess] = useState(false);

  // Sample call browser audio preview state
  const [playingSample, setPlayingSample] = useState<"dental" | "realestate" | null>(null);

  // Separate Dental & Real Estate ROI Calculators in USD ($)
  const [calcNiche, setCalcNiche] = useState<"dental" | "realestate">("dental");
  const [dentalMissed, setDentalMissed] = useState(30);
  const [dentalTicket, setDentalTicket] = useState(350);
  const [dentalCloseRate, setDentalCloseRate] = useState(50);

  const [realtorLeads, setRealtorLeads] = useState(40);
  const [realtorCommission, setRealtorCommission] = useState(3500);
  const [realtorCloseRate, setRealtorCloseRate] = useState(15);

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    async function checkAuthAndPlan() {
      const savedPlan = (localStorage.getItem("zyntax_active_plan") || "").toLowerCase();
      if (savedPlan.includes("growth") || savedPlan.includes("enterprise")) {
        setHasAdvanceAccess(true);
        setSelectedEngine("vadvance");
      }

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
    checkAuthAndPlan();
  }, []);

  const handleSelectVersion = (ver: "beta2" | "vadvance") => {
    setVersionMenuOpen(false);
    if (ver === "beta2") {
      setSelectedEngine("beta2");
      return;
    }
    if (hasAdvanceAccess) {
      setSelectedEngine("vadvance");
    } else {
      window.location.href = isLoggedIn
        ? "/billing?plan=growth"
        : `/signup?redirect=${encodeURIComponent("/billing?plan=growth")}`;
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem("zyntax_user");
    localStorage.removeItem("zyntax_active_plan");
    setIsLoggedIn(false);
    setHasAdvanceAccess(false);
    window.location.href = "/";
  };

  const handleClaimPilot = () => {
    if (!isLoggedIn) {
      window.location.href = "/signup?plan=pilot";
      return;
    }
    localStorage.setItem("zyntax_active_plan", "7-Day Free Pilot (Beta 2.0)");
    window.location.href = "/dashboard?pilot=activated";
  };

  const toggleSampleAudio = (type: "dental" | "realestate") => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (playingSample === type) {
      window.speechSynthesis.cancel();
      setPlayingSample(null);
      return;
    }

    window.speechSynthesis.cancel();
    const script =
      type === "dental"
        ? "Caller: Hi, I have severe tooth pain, can I see the dentist today? Zyntax AI Assistant: Hello! I am the automated AI assistant for Smile Care Dental Clinic. Because you mentioned severe pain, I have reserved a priority 5 PM slot and alerted the front-desk team. Clinic directions have been sent to your phone."
        : "Caller: Hi, I saw your 3 bedroom listing online, what is the price? Zyntax AI Assistant: Hello! I am the automated AI assistant for Skyline Properties. That residence starts at 450 thousand dollars. Are you looking to buy for yourself or invest? I have sent the brochure and locked a Saturday 11 AM tour.";

    const utterance = new SpeechSynthesisUtterance(script);
    utterance.lang = "en-US";
    utterance.rate = 0.98;
    utterance.onend = () => setPlayingSample(null);
    utterance.onerror = () => setPlayingSample(null);

    setPlayingSample(type);
    window.speechSynthesis.speak(utterance);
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
              ? "Dental Clinic AI Demo call initiated! Answer your phone in 5–10 seconds."
              : "Real Estate AI Demo call initiated! Answer your phone in 5–10 seconds."
        });
      }
    } catch {
      setCallStatus({ ok: false, msg: "Network error while triggering call." });
    } finally {
      setCalling(false);
    }
  };

  // USD ROI Estimates
  const dentalBooked = Math.round(dentalMissed * 0.5);
  const dentalClosed = Math.round(dentalBooked * (dentalCloseRate / 100));
  const dentalEstRevenue = dentalClosed * dentalTicket;

  const realtorBooked = Math.round(realtorLeads * 0.35);
  const realtorClosed = Math.max(1, Math.round(realtorBooked * (realtorCloseRate / 100)));
  const realtorEstRevenue = Math.round(
    realtorBooked * (realtorCloseRate / 100) * realtorCommission
  );

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col">
      {/* Top Navbar with Zyntax AI Version Dropdown + Three-Dot Navigation Menu */}
      <header className="sticky top-0 z-40 border-b border-[#1F2937] bg-[#0B0F19]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          {/* Left: Zyntax AI Brand + Version Dropdown (Beta 2.0 / vAdvance) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setVersionMenuOpen(!versionMenuOpen);
                setThreeDotOpen(false);
              }}
              className="flex items-center space-x-2.5 hover:bg-[#111827] px-2.5 py-1.5 rounded-xl border border-transparent hover:border-[#1F2937] transition"
            >
              <img
                src="/logo.png"
                alt="Zyntax AI"
                className="w-8 h-8 rounded-lg object-cover border border-cyan-500/40"
              />
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-white">
                    Zyntax AI
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {selectedEngine === "vadvance" ? "vAdvance" : "Beta 2.0"}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </div>
              </div>
            </button>

            {versionMenuOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-[#111827] border border-[#1F2937] rounded-2xl shadow-2xl p-2 space-y-1.5 z-50">
                <button
                  type="button"
                  onClick={() => handleSelectVersion("beta2")}
                  className={`w-full text-left p-3 rounded-xl transition ${
                    selectedEngine === "beta2"
                      ? "bg-emerald-500/10 border border-emerald-500/30"
                      : "hover:bg-[#0B0F19]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-white">Zyntax AI Beta 2.0</span>
                    <span className="text-[10px] font-bold text-emerald-400">Active</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    24/7 Voice Receptionist, Calendar Booking &amp; SMS Follow-up
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectVersion("vadvance")}
                  className={`w-full text-left p-3 rounded-xl transition ${
                    selectedEngine === "vadvance"
                      ? "bg-cyan-500/10 border border-cyan-500/30"
                      : "hover:bg-[#0B0F19]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-cyan-300 flex items-center gap-1.5">
                      <span>Zyntax AI vAdvance</span>
                      {!hasAdvanceAccess && <Lock className="w-3 h-3 text-amber-400" />}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
                      {hasAdvanceAccess ? "Unlocked" : "Growth+ Plan"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    6-Month Patient Recall, Outbound Speed-to-Lead &amp; Priority Triage
                  </p>
                </button>
              </div>
            )}
          </div>

          {/* Right: Auth Buttons + Three-Dot Menu (⋮) */}
          <div className="flex items-center space-x-2.5">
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

            {/* Three-Dot Menu (Live Demo & Audio, ROI Estimator, Pricing, About, Contact) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setThreeDotOpen(!threeDotOpen);
                  setVersionMenuOpen(false);
                }}
                aria-label="Navigation Menu"
                className="p-2 rounded-xl bg-[#111827] border border-[#1F2937] hover:border-slate-600 text-slate-200 transition"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {threeDotOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[#111827] border border-[#1F2937] rounded-2xl shadow-2xl py-2 z-50 text-xs font-semibold">
                  <a
                    href="/#demo"
                    onClick={() => setThreeDotOpen(false)}
                    className="block px-4 py-2.5 text-slate-200 hover:bg-[#0B0F19] hover:text-emerald-400 transition"
                  >
                    Live Demo &amp; Audio
                  </a>
                  <a
                    href="/#calculator"
                    onClick={() => setThreeDotOpen(false)}
                    className="block px-4 py-2.5 text-slate-200 hover:bg-[#0B0F19] hover:text-emerald-400 transition"
                  >
                    ROI Estimator ($)
                  </a>
                  <a
                    href="/#pricing"
                    onClick={() => setThreeDotOpen(false)}
                    className="block px-4 py-2.5 text-slate-200 hover:bg-[#0B0F19] hover:text-emerald-400 transition"
                  >
                    Pricing (USD / INR)
                  </a>
                  <div className="my-1 border-t border-[#1F2937]" />
                  <a
                    href="/about"
                    onClick={() => setThreeDotOpen(false)}
                    className="block px-4 py-2.5 text-slate-200 hover:bg-[#0B0F19] hover:text-emerald-400 transition"
                  >
                    About
                  </a>
                  <a
                    href="/contact"
                    onClick={() => setThreeDotOpen(false)}
                    className="block px-4 py-2.5 text-slate-200 hover:bg-[#0B0F19] hover:text-emerald-400 transition"
                  >
                    Contact (zyntaxai@gmail.com)
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-5 pt-14 pb-20 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>English &amp; Hinglish AI Voice Receptionist • 7-Day Free Pilot</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
              Answer Every Inbound Call &amp; Book{" "}
              <span className="text-emerald-400">More Clinic Chairs &amp; Site Visits.</span>
            </h1>

            <p className="text-sm text-slate-400 leading-relaxed max-w-xl">
              Zyntax AI answers missed and after-hours calls in natural English &amp; Hinglish, qualifies patient urgency or buyer budget, sends instant SMS/location details, and syncs appointments directly to your calendar.
            </p>

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
                  <Stethoscope className="w-4 h-4" />
                  <span>For Dental Clinics</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Urgent pain routing to staff, calendar slot booking &amp; 6-month recall reminders.
                </p>
              </div>

              <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <Building2 className="w-4 h-4" />
                  <span>For Real Estate Teams</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Fast inquiry follow-up, budget &amp; timeline checks, and site visit scheduling.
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
                View Plans (From $99/mo)
              </a>
            </div>

            <p className="text-[11px] text-slate-400">
              <strong className="text-slate-200">Pilot terms:</strong> No card required today. After 7 days, choose a monthly plan in USD or INR to continue—no automatic charge.
            </p>
          </div>

          {/* Dual Niche Live Outbound Demo + 60s Audio Sample Card */}
          <div id="demo" className="bg-[#111827] border border-[#1F2937] rounded-2xl p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Hear Sample Calls or Test on Your Phone</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Listen to a sample conversation or trigger a live demo call
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <PhoneCall className="w-5 h-5 text-emerald-400" />
              </div>
            </div>

            {/* Instant Browser Sample Call Audio Bar */}
            <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sample Call Preview (No Phone Needed)</span>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => toggleSampleAudio("dental")}
                  className="px-3 py-2 rounded-lg bg-[#111827] hover:border-cyan-500/50 border border-[#1F2937] text-[11px] font-bold text-cyan-300 flex items-center justify-center gap-1.5 transition"
                >
                  {playingSample === "dental" ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>Stop Dental Sample</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>Play Dental Sample</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleSampleAudio("realestate")}
                  className="px-3 py-2 rounded-lg bg-[#111827] hover:border-emerald-500/50 border border-[#1F2937] text-[11px] font-bold text-emerald-300 flex items-center justify-center gap-1.5 transition"
                >
                  {playingSample === "realestate" ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>Stop Realtor Sample</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 fill-current" />
                      <span>Play Realtor Sample</span>
                    </>
                  )}
                </button>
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
                  Urgent routing &amp; slot booking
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
                  onClick={() => setDemoLang("english")}
                  className={`px-2.5 py-1 rounded-lg ${
                    demoLang === "english"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setDemoLang("hinglish")}
                  className={`px-2.5 py-1 rounded-lg ${
                    demoLang === "hinglish"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Hinglish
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
                  placeholder="+14155550199 or +919876543210"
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
                  I consent to receive an automated AI demo call from Zyntax AI. All calls disclose that you are speaking with an AI assistant and include a recording notice.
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
                        ? "Call My Phone — Dental Clinic Demo"
                        : "Call My Phone — Real Estate Demo"}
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
              <div className="inline-block text-[11px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full">
                Early Pilot Cohort Open • Dental Clinics &amp; Real Estate Teams
              </div>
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
                      <strong className="text-white">Urgent Case Routing:</strong> Flags severe toothache or swelling and alerts front-desk staff immediately so urgent patients get priority slots. <em className="text-slate-400">(Routes alerts to staff; does not provide medical advice.)</em>
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CalendarCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">6-Month Recall &amp; Follow-Up AI:</strong> Reaches out to past patients due for scaling, checkups, or post-treatment reviews (vAdvance / Growth+).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Fewer No-Shows with Automatic Reminders:</strong> Sends clinic map pin and pre-visit SMS reminders after booking.
                    </span>
                  </li>
                </ul>

                <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-3.5 text-[11px] text-slate-300">
                  <span className="text-cyan-400 font-bold">Realistic ROI:</span> One{" "}
                  <strong className="text-white">dental implant or full-mouth rehab case</strong> can cover several months of your subscription.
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
                      <strong className="text-white">Fast Inquiry Follow-Up:</strong> Connects with consented portal and ad inquiries quickly so buyers speak to your assistant before calling competitors (vAdvance / Growth+).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Smart Budget &amp; Timeline Qualification:</strong> Asks Buy/Rent, Budget range, and shifting timeline—tagging serious buyers as <strong className="text-emerald-400">Priority Leads</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CalendarCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Instant Details &amp; Site Visit Scheduler:</strong> Sends property details + location pin and books site visit slots onto your calendar.
                    </span>
                  </li>
                </ul>

                <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-3.5 text-[11px] text-slate-300">
                  <span className="text-emerald-400 font-bold">Realistic ROI:</span> Closing just{" "}
                  <strong className="text-white">one mid-to-high value property sale</strong> can cover multiple months—or a full year—of Zyntax AI.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ROI Estimator in USD ($) */}
        <section id="calculator" className="border-t border-[#1F2937] bg-[#0B0F19] py-16">
          <div className="max-w-5xl mx-auto px-5 space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black text-white">Estimated Monthly Revenue Calculator (USD)</h2>
              <p className="text-xs text-slate-400">
                Select your industry and adjust your actual close rate to view a conservative USD estimate
              </p>

              <div className="inline-flex bg-[#111827] border border-[#1F2937] p-1 rounded-xl text-xs font-bold mt-2">
                <button
                  type="button"
                  onClick={() => setCalcNiche("dental")}
                  className={`px-4 py-2 rounded-lg transition ${
                    calcNiche === "dental"
                      ? "bg-cyan-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Dental Clinic Estimator
                </button>
                <button
                  type="button"
                  onClick={() => setCalcNiche("realestate")}
                  className={`px-4 py-2 rounded-lg transition ${
                    calcNiche === "realestate"
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Real Estate Estimator
                </button>
              </div>
            </div>

            {calcNiche === "dental" ? (
              <div className="grid md:grid-cols-2 gap-8 bg-[#111827] border border-[#1F2937] rounded-2xl p-7 items-center">
                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Missed Patient Calls / Month</span>
                      <span className="font-bold text-white">{dentalMissed} calls</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={150}
                      value={dentalMissed}
                      onChange={(e) => setDentalMissed(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Average Treatment Value ($)</span>
                      <span className="font-bold text-white">
                        ${dentalTicket.toLocaleString("en-US")}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={2500}
                      step={50}
                      value={dentalTicket}
                      onChange={(e) => setDentalTicket(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">% of Bookings That Show Up &amp; Pay</span>
                      <span className="font-bold text-cyan-400">{dentalCloseRate}%</span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={80}
                      step={5}
                      value={dentalCloseRate}
                      onChange={(e) => setDentalCloseRate(Number(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                  </div>
                </div>

                <div className="bg-[#0B0F19] border border-cyan-500/30 rounded-2xl p-6 text-center space-y-2">
                  <div className="text-[11px] uppercase tracking-wider font-bold text-cyan-400">
                    Estimated Projection (Not Guaranteed)
                  </div>
                  <div className="text-3xl font-black text-white font-mono">
                    ${dentalEstRevenue.toLocaleString("en-US")}/mo
                  </div>
                  <p className="text-xs text-slate-400">
                    {dentalMissed} missed calls $\rightarrow$ ~{dentalBooked} appointments booked $\rightarrow$ ~{dentalClosed} paying patients at {dentalCloseRate}% show/close rate.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-8 bg-[#111827] border border-[#1F2937] rounded-2xl p-7 items-center">
                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Unanswered Buyer Inquiries / Month</span>
                      <span className="font-bold text-white">{realtorLeads} leads</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={200}
                      value={realtorLeads}
                      onChange={(e) => setRealtorLeads(Number(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Average Commission Per Closed Deal ($)</span>
                      <span className="font-bold text-white">
                        ${realtorCommission.toLocaleString("en-US")}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1000}
                      max={15000}
                      step={500}
                      value={realtorCommission}
                      onChange={(e) => setRealtorCommission(Number(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">% of Site Visits That Actually Close</span>
                      <span className="font-bold text-emerald-400">{realtorCloseRate}%</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={40}
                      step={5}
                      value={realtorCloseRate}
                      onChange={(e) => setRealtorCloseRate(Number(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>

                <div className="bg-[#0B0F19] border border-emerald-500/30 rounded-2xl p-6 text-center space-y-2">
                  <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-400">
                    Estimated Projection (Not Guaranteed)
                  </div>
                  <div className="text-3xl font-black text-white font-mono">
                    ${realtorEstRevenue.toLocaleString("en-US")}/mo
                  </div>
                  <p className="text-xs text-slate-400">
                    {realtorLeads} inquiries $\rightarrow$ ~{realtorBooked} site visits booked $\rightarrow$ ~{realtorClosed} closed deal(s) at {realtorCloseRate}% close rate.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Pricing Section — Dollar ($) Primary + Dual Currency Support */}
        <section id="pricing" className="border-t border-[#1F2937] bg-[#0D1322] py-20">
          <div className="max-w-7xl mx-auto px-5 space-y-10">
            <div className="text-center space-y-2">
              <h2 className="text-2xl md:text-3xl font-black text-white">
                Start With a 7-Day Free Pilot
              </h2>
              <p className="text-xs text-slate-400">
                No credit card required to start. After day 7, pay in USD ($) or INR (₹) based on your plan—no automatic charges.
              </p>
            </div>

            <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                  7-Day Free Pilot • Beta 2.0 Included
                </div>
                <h3 className="text-lg font-black text-white">
                  Test Zyntax AI Live on Your Clinic or Brokerage Number
                </h3>
                <p className="text-xs text-slate-300">
                  Includes English &amp; Hinglish AI voice answering, calendar slot booking, and live call &amp; booking dashboard. Upgrade to Growth or Enterprise anytime to unlock vAdvance.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClaimPilot}
                className="w-full md:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-xs transition inline-flex items-center justify-center gap-2 shrink-0"
              >
                <span>Start 7-Day Free Pilot</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Plans Grid in USD ($) + INR Equivalent */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  id: "solo",
                  name: "Solo Chair / Agent",
                  price: "$99",
                  inrSub: "₹8,999 INR",
                  minutes: "120 AI voice minutes / mo",
                  overage: "$0.38 / extra minute",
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
                  price: "$199",
                  inrSub: "₹16,500 INR",
                  minutes: "300 AI voice minutes / mo",
                  overage: "$0.35 / extra minute",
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
                  price: "$299",
                  inrSub: "₹24,900 INR",
                  popular: true,
                  minutes: "850 AI voice minutes / mo",
                  overage: "$0.28 / extra minute",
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
                  price: "$599",
                  inrSub: "₹49,900 INR",
                  minutes: "2,000 AI voice minutes / mo",
                  overage: "$0.25 / extra minute",
                  features: [
                    "Full Zyntax AI vAdvance + multi-location",
                    "Dedicated SIP trunking & custom scripts",
                    "CRM webhook & multi-chair routing",
                    "Priority onboarding support"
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
                          Popular
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="text-3xl font-black text-white">
                        {tier.price}
                        <span className="text-xs font-normal text-slate-400">/mo</span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-400">
                        or {tier.inrSub}/mo
                      </div>
                      <div className="text-[11px] font-mono text-cyan-400 mt-1">
                        {tier.minutes}
                      </div>
                      <div className="text-[11px] text-slate-400">{tier.overage}</div>
                    </div>

                    <ul className="space-y-2.5 pt-2">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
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

            <div className="flex flex-col items-center justify-center gap-1.5 text-center text-[11px] text-slate-400 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Supports both USD ($) and INR (₹) checkout via Razorpay after account verification.</span>
              </div>
              <p>
                Outbound calls are placed only to consented inquiries in accordance with applicable telecom and data-privacy norms.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Complete Footer with All Links + Official Email */}
      <footer className="border-t border-[#1F2937] bg-[#0B0F19] py-12">
        <div className="max-w-7xl mx-auto px-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs text-slate-400">
          <div className="space-y-2.5">
            <div className="flex items-center space-x-2">
              <img
                src="/logo.png"
                alt="Zyntax AI"
                className="w-7 h-7 rounded-lg object-cover border border-cyan-500/40"
              />
              <span className="font-extrabold text-sm text-white">Zyntax AI</span>
            </div>
            <p className="leading-relaxed">
              Automated AI Voice Receptionist &amp; Booking Assistant for Dental Clinics and Real Estate Teams.
            </p>
            <a
              href="mailto:zyntaxai@gmail.com"
              className="inline-flex items-center gap-1.5 text-emerald-400 font-bold hover:underline pt-1"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>zyntaxai@gmail.com</span>
            </a>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-white">Product</div>
            <ul className="space-y-1.5">
              <li>
                <a href="/#demo" className="hover:text-white transition">
                  Live Demo &amp; Audio
                </a>
              </li>
              <li>
                <a href="/#calculator" className="hover:text-white transition">
                  ROI Estimator ($)
                </a>
              </li>
              <li>
                <a href="/#pricing" className="hover:text-white transition">
                  Pricing (USD &amp; INR)
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-white">Company</div>
            <ul className="space-y-1.5">
              <li>
                <a href="/about" className="hover:text-white transition">
                  About Us
                </a>
              </li>
              <li>
                <a href="/contact" className="hover:text-white transition">
                  Contact Support
                </a>
              </li>
              <li>
                <a href="/signup?plan=pilot" className="hover:text-white transition">
                  7-Day Free Pilot
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-bold text-white">Legal &amp; Compliance</div>
            <ul className="space-y-1.5">
              <li>
                <a href="/privacy" className="hover:text-white transition">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms" className="hover:text-white transition">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      {/* Corner Floating AI Assistant Toggle */}
      <FloatingAiChat />
    </div>
  );
}

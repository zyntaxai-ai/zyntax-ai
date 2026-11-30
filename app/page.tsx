"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  PhoneCall,
  Calculator,
  CreditCard,
  LayoutDashboard,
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
  ShieldCheck,
  Clock,
  MessageSquare,
  Zap,
  Volume2,
  Play,
  Square,
  HelpCircle,
  Lock,
  Activity,
  Bot,
  Layers
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

type NicheType = "dental" | "realestate" | "consulting";

interface ScenarioData {
  title: string;
  badge: string;
  transcript: { speaker: "Caller" | "Zyntax AI"; text: string }[];
  outcome: string;
  smsSent: string;
}

const SCENARIOS: Record<NicheType, ScenarioData> = {
  dental: {
    title: "Dental Clinic Front-Desk & Appointment Triage",
    badge: "Dental Receptionist AI",
    transcript: [
      {
        speaker: "Zyntax AI",
        text: "Good afternoon! Thank you for calling BrightSmile Dental. This call may be recorded for quality and scheduling accuracy. All front-desk lines are currently assisting patients—how can I help you today?"
      },
      {
        speaker: "Caller",
        text: "Hi, I need to book a routine dental cleaning and exam this week if possible."
      },
      {
        speaker: "Zyntax AI",
        text: "I can help get you scheduled right away. We have a 4:30 PM slot open with Dr. Mehta today. Shall I reserve that time and text you our clinic address?"
      },
      {
        speaker: "Caller",
        text: "Yes, 4:30 PM works great. Thank you!"
      }
    ],
    outcome: "Appointment Slot Reserved • 4:30 PM Today (Sample Walkthrough)",
    smsSent: "BrightSmile Dental: Your 4:30 PM appointment request is logged. Reply STOP to opt out."
  },
  realestate: {
    title: "Property Buyer Inquiry & Site Visit Scheduling",
    badge: "Real Estate Concierge AI",
    transcript: [
      {
        speaker: "Zyntax AI",
        text: "Hello! You've reached Apex Realty Group. Please note this call may be recorded for scheduling. Our advisors are currently on site tours—are you calling about a listing or to book a visit?"
      },
      {
        speaker: "Caller",
        text: "I saw your 3BHK listing in Arera Colony and wanted to know if it's available for a visit this weekend."
      },
      {
        speaker: "Zyntax AI",
        text: "Yes, that property is active! Are you looking for personal residence or investment, and does Saturday at 11:00 AM work for a walkthrough?"
      },
      {
        speaker: "Caller",
        text: "Personal residence, and Saturday 11 AM is perfect."
      }
    ],
    outcome: "Site Visit Requested • Sat 11:00 AM (Sample Walkthrough)",
    smsSent: "Apex Realty: Walkthrough requested for Sat 11:00 AM. Reply STOP to opt out."
  },
  consulting: {
    title: "B2B Strategy & Discovery Call Intake",
    badge: "Consulting Intake AI",
    transcript: [
      {
        speaker: "Zyntax AI",
        text: "Hi! Thanks for calling ScaleOps Advisory. This call may be recorded for intake accuracy. Our team is currently in a client workshop—would you like to schedule a 15-minute discovery call?"
      },
      {
        speaker: "Caller",
        text: "Yes, we're looking for help automating our inbound lead follow-up next quarter."
      },
      {
        speaker: "Zyntax AI",
        text: "Understood—our automation team handles that directly. I have tomorrow at 2:00 PM open on the partner calendar. Should I send a confirmation text?"
      },
      {
        speaker: "Caller",
        text: "Please do, that sounds great."
      }
    ],
    outcome: "Discovery Call Logged • Tomorrow 2:00 PM (Sample Walkthrough)",
    smsSent: "ScaleOps: Discovery call requested for tomorrow at 2:00 PM. Reply STOP to opt out."
  }
};

export default function HomePage() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Interactive Scenario & Live Call State
  const [selectedNiche, setSelectedNiche] = useState<NicheType>("dental");
  const [activeStep, setActiveStep] = useState<number>(4);
  const [playingSim, setPlayingSim] = useState(false);
  const [demoPhone, setDemoPhone] = useState("");
  const [demoConsent, setDemoConsent] = useState(false);
  const [calling, setCalling] = useState(false);
  const [callStatus, setCallStatus] = useState<{ ok: boolean; text: string } | null>(null);

  // Conservative Missed-Call ROI Calculator State
  const [missedCallsPerWeek, setMissedCallsPerWeek] = useState(15);
  const [avgCaseValue, setAvgCaseValue] = useState(300);
  const [closeRate, setCloseRate] = useState(20);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    async function checkSession() {
      try {
        if (isSupabaseConfigured && supabase) {
          const {
            data: { session }
          } = await supabase.auth.getSession();
          if (session?.user) {
            setUserEmail(session.user.email || "Active Workspace");
            setCheckingAuth(false);
            return;
          }
        }
        const localUser = localStorage.getItem("zyntax_user");
        if (localUser) {
          const parsed = JSON.parse(localUser);
          setUserEmail(parsed.email || "Active Workspace");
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

  useEffect(() => {
    if (!playingSim) return;
    if (activeStep >= SCENARIOS[selectedNiche].transcript.length) {
      setPlayingSim(false);
      return;
    }
    const timer = setTimeout(() => {
      setActiveStep((prev) => prev + 1);
    }, 1100);
    return () => clearTimeout(timer);
  }, [playingSim, activeStep, selectedNiche]);

  const handleStartSim = () => {
    setActiveStep(1);
    setPlayingSim(true);
  };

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

    if (!demoConsent) {
      setCallStatus({
        ok: false,
        text: "Please check the consent box confirming you own this phone number before placing a test call."
      });
      return;
    }

    // Client-side 1 call per number per day check
    const normalized = demoPhone.replace(/[^\d+]/g, "");
    const todayKey = `zyntax_demo_${normalized}_${new Date().toISOString().slice(0, 10)}`;
    if (localStorage.getItem(todayKey)) {
      setCallStatus({
        ok: false,
        text: "Daily limit reached: Only 1 live test call per phone number per day is allowed to prevent abuse."
      });
      return;
    }

    setCalling(true);
    setCallStatus(null);

    try {
      const res = await fetch("/api/telephony/outbound", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: normalized,
          niche: selectedNiche,
          consent: true
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem(todayKey, "1");
        setCallStatus({
          ok: true,
          text: data.message || `Dialing ${normalized} now! Answer your phone to test the AI greeting.`
        });
      } else {
        setCallStatus({
          ok: false,
          text:
            data.error ||
            data.message ||
            "Could not initiate call. Verify your number in Twilio Caller IDs or try again tomorrow."
        });
      }
    } catch {
      setCallStatus({ ok: false, text: "Network error triggering live test call." });
    } finally {
      setCalling(false);
    }
  };

  const monthlyMissedCalls = Math.round(missedCallsPerWeek * 4.3);
  const estimatedClients = Math.round(monthlyMissedCalls * (closeRate / 100));
  const estimatedMonthlyRevenue = estimatedClients * avgCaseValue;
  const estimatedAnnualRevenue = estimatedMonthlyRevenue * 12;

  const currentScenario = SCENARIOS[selectedNiche];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-emerald-500/30">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-50 bg-[#0B0F19]/90 backdrop-blur-md border-b border-[#1F2937]">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          {/* Clickable Brand Logo Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center space-x-2.5 group focus:outline-none py-1.5 px-2 -ml-2 rounded-xl hover:bg-[#111827] border border-transparent hover:border-[#1F2937] transition"
              title="Click Logo for Menu"
            >
              <img
                src="/logo.png"
                alt="Zyntax AI"
                className="w-8 h-8 rounded-lg object-cover shrink-0 border border-cyan-500/40"
              />
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-white">Zyntax AI</span>
                  <ChevronDown
                    className={`w-4 h-4 text-cyan-400 transition-transform ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </div>
                <div className="text-[10px] text-slate-400 leading-none">Click logo for menu</div>
              </div>
            </button>

            {menuOpen && (
              <div className="absolute left-0 top-14 w-64 bg-[#111827] border border-[#1F2937] rounded-xl shadow-2xl py-2 z-50">
                {userEmail && (
                  <div className="px-4 py-2.5 border-b border-[#1F2937] mb-1">
                    <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">
                      Authenticated Workspace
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
                  <span>ROI Estimator</span>
                </a>

                <a
                  href="#integrations"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-xs text-slate-200 hover:bg-[#1F2937] transition"
                >
                  <Layers className="w-4 h-4 text-purple-400" />
                  <span>Integrations</span>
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
                      className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-emerald-400 hover:bg-[#1F2937] transition"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Open Telemetry Dashboard</span>
                    </a>
                    <a
                      href="/onboarding"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs text-slate-300 hover:bg-[#1F2937] transition"
                    >
                      <Bot className="w-4 h-4 text-slate-400" />
                      <span>Configure AI Persona</span>
                    </a>
                    <a
                      href="/billing"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs text-amber-400 hover:bg-[#1F2937] transition"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Manage Plan &amp; Billing</span>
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
                  <>
                    <a
                      href="/signup"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-emerald-400 hover:bg-[#1F2937] transition"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Apply for Free Pilot</span>
                    </a>
                    <a
                      href="/login"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-xs text-slate-300 hover:bg-[#1F2937] transition"
                    >
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                      <span>Sign In</span>
                    </a>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right Side CTA */}
          <div className="flex items-center">
            {!checkingAuth && userEmail ? (
              <a
                href="/dashboard"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 rounded-lg text-xs flex items-center gap-2 transition shadow-lg shadow-emerald-500/20"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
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
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-5 py-12 space-y-24">
        {/* Hero Overview */}
        <section className="text-center max-w-3xl mx-auto space-y-6 pt-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>24/7 AI Call Triage • Instant Missed-Call SMS Follow-Up</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-[1.1]">
            Never Lose Another High-Value Client to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Voicemail
            </span>
          </h1>

          <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Zyntax AI answers unanswered business calls immediately, captures caller intent and preferred appointment times, logs every inquiry to your live dashboard, and sends instant SMS confirmations.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="#real-call-scenario"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-xs flex items-center gap-2 transition shadow-xl shadow-emerald-500/20"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Test Real Call Scenario</span>
            </a>
            <a
              href="#roi-calculator"
              className="bg-[#111827] hover:bg-[#1F2937] border border-[#1F2937] text-white font-bold px-6 py-3.5 rounded-xl text-xs flex items-center gap-2 transition"
            >
              <Calculator className="w-4 h-4 text-cyan-400" />
              <span>Estimate Missed Revenue</span>
            </a>
          </div>
        </section>

        {/* Founding Pilot Banner (Honest Early-Stage Social Proof Strategy) */}
        <section className="bg-gradient-to-r from-emerald-950/30 via-[#111827] to-cyan-950/20 border border-emerald-500/30 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
              Founding Pilot Cohort • Limited to 5 Clinics &amp; Agencies
            </span>
            <h2 className="text-lg md:text-xl font-black text-white">
              Run a Free 14-Day Pilot &amp; Benchmark Your Real Call Recovery
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              We are onboarding 5 dental practices and real estate teams for a hands-on pilot. Track every answered call, booked appointment, and estimated revenue recovered with zero setup fees.
            </p>
          </div>
          <a
            href="/signup"
            className="shrink-0 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-5 py-3 rounded-xl text-xs flex items-center gap-2 transition"
          >
            <span>Claim Pilot Spot</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </section>

        {/* Section 1: Real Call Scenario */}
        <section id="real-call-scenario" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
              Real Call Scenario
            </span>
            <h2 className="text-2xl md:text-4xl font-black text-white">
              Experience Live AI Voice Triage
            </h2>
            <p className="text-xs md:text-sm text-slate-400">
              Preview sample call flows below—complete with call-recording disclosure and SMS opt-out compliance—or request a live test call to your own phone.
            </p>
          </div>

          {/* Niche Selector Pills */}
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { id: "dental" as NicheType, label: "Dental Clinic", icon: Stethoscope },
              { id: "realestate" as NicheType, label: "Real Estate", icon: Building2 },
              { id: "consulting" as NicheType, label: "Consulting Firm", icon: Briefcase }
            ].map((item) => {
              const Icon = item.icon;
              const active = selectedNiche === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedNiche(item.id);
                    setActiveStep(SCENARIOS[item.id].transcript.length);
                    setPlayingSim(false);
                  }}
                  className={`px-5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition ${
                    active
                      ? "bg-emerald-500/15 border-emerald-500 text-emerald-300"
                      : "bg-[#111827] border-[#1F2937] text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 7 Cols: Sample Transcript */}
            <div className="lg:col-span-7 bg-[#111827] border border-[#1F2937] rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#1F2937]">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                      {currentScenario.badge}
                    </span>
                    <h3 className="text-sm font-bold text-white mt-0.5">{currentScenario.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={playingSim ? () => setPlayingSim(false) : handleStartSim}
                    className="px-3.5 py-1.5 rounded-lg bg-[#0B0F19] hover:bg-[#1F2937] border border-[#1F2937] text-xs font-bold text-emerald-400 flex items-center gap-1.5 transition"
                  >
                    {playingSim ? (
                      <>
                        <Square className="w-3.5 h-3.5" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Replay Sample</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-3 py-4 max-h-80 overflow-y-auto">
                  {currentScenario.transcript.slice(0, activeStep).map((line, idx) => {
                    const isAI = line.speaker === "Zyntax AI";
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl text-xs leading-relaxed border ${
                          isAI
                            ? "bg-emerald-950/20 border-emerald-500/20 text-slate-200 ml-0 mr-6"
                            : "bg-[#0B0F19] border-[#1F2937] text-slate-300 ml-6 mr-0"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider ${
                              isAI ? "text-emerald-400" : "text-cyan-400"
                            }`}
                          >
                            {line.speaker}
                          </span>
                          {isAI && <Volume2 className="w-3 h-3 text-emerald-400" />}
                        </div>
                        <p>{line.text}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#0B0F19] border border-emerald-500/30 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{currentScenario.outcome}</span>
                </div>
                <div className="text-[11px] font-mono text-slate-400 pl-6">
                  SMS Follow-Up: &ldquo;{currentScenario.smsSent}&rdquo;
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Protected Live Test Dialer */}
            <div className="lg:col-span-5 bg-gradient-to-b from-[#111827] to-[#0B0F19] border border-[#1F2937] rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <PhoneForwarded className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-white">Test Live AI Call on Your Phone</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enter your own mobile number to hear the{" "}
                  <span className="text-emerald-400 font-semibold capitalize">{selectedNiche}</span> AI receptionist live. Limited to{" "}
                  <span className="text-slate-200 font-semibold">1 test call per number per day</span>.
                </p>
              </div>

              <form onSubmit={handleTriggerLiveCall} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                    Your Mobile Number (Include Country Code, e.g. +91 or +1)
                  </label>
                  <input
                    type="tel"
                    required
                    value={demoPhone}
                    onChange={(e) => setDemoPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-4 py-3 text-sm text-white font-mono focus:outline-none"
                  />
                </div>

                {/* Mandatory Consent Checkbox */}
                <label className="flex items-start gap-2.5 text-[11px] text-slate-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    required
                    checked={demoConsent}
                    onChange={(e) => setDemoConsent(e.target.checked)}
                    className="mt-0.5 rounded border-slate-700 bg-[#0B0F19] text-emerald-500 focus:ring-emerald-500"
                  />
                  <span>
                    I confirm this is my own phone number and consent to receive one automated demo call and SMS summary (reply STOP to opt out).
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={calling}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  {calling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Initiating Call...</span>
                    </>
                  ) : (
                    <>
                      <PhoneCall className="w-4 h-4" />
                      <span>Call My Phone Now</span>
                    </>
                  )}
                </button>

                {callStatus && (
                  <div
                    className={`p-3 rounded-xl text-xs border leading-relaxed ${
                      callStatus.ok
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                    }`}
                  >
                    {callStatus.text}
                  </div>
                )}
              </form>

              <div className="pt-3 border-t border-[#1F2937] text-[11px] text-slate-500 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Includes automated call-recording notice &amp; daily rate protection</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Conservative Missed-Call ROI Estimator */}
        <section id="roi-calculator" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider">
              Interactive Revenue Estimator
            </span>
            <h2 className="text-2xl md:text-4xl font-black text-white">
              Missed-Call Revenue Estimator
            </h2>
            <p className="text-xs md:text-sm text-slate-400">
              Most callers who reach voicemail hang up without leaving a message and call another provider. Adjust the sliders below to estimate your recoverable pipeline.
            </p>
          </div>

          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 md:p-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">Unanswered / Missed Calls Per Week</span>
                  <span className="font-mono font-bold text-emerald-400">{missedCallsPerWeek} calls / wk</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={100}
                  value={missedCallsPerWeek}
                  onChange={(e) => setMissedCallsPerWeek(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">Average Client / Treatment Value</span>
                  <span className="font-mono font-bold text-cyan-400">${avgCaseValue.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={5000}
                  step={50}
                  value={avgCaseValue}
                  onChange={(e) => setAvgCaseValue(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">Assumed Booking Conversion Rate (Estimate)</span>
                  <span className="font-mono font-bold text-amber-400">{closeRate}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={50}
                  step={5}
                  value={closeRate}
                  onChange={(e) => setCloseRate(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#0B0F19] border border-emerald-500/30 rounded-2xl p-6 space-y-5">
              <div className="space-y-1">
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                  Estimated Monthly Recoverable Pipeline
                </div>
                <div className="text-4xl md:text-5xl font-black text-emerald-400 font-mono">
                  ${estimatedMonthlyRevenue.toLocaleString()}
                </div>
                <p className="text-[10px] text-slate-500">
                  *Illustrative estimate based on your slider inputs; actual results vary by practice and call volume.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#1F2937] text-xs">
                <div>
                  <div className="text-slate-500 text-[11px]">Est. Booked Clients / Mo</div>
                  <div className="font-bold text-white font-mono text-base">~{estimatedClients}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-[11px]">Est. Annualized Value</div>
                  <div className="font-bold text-cyan-400 font-mono text-base">
                    ${estimatedAnnualRevenue.toLocaleString()}
                  </div>
                </div>
              </div>

              <a
                href={userEmail ? "/dashboard" : "/signup"}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition"
              >
                <span>{userEmail ? "Open Live Console" : "Test With a Free Pilot"}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Integrations Section */}
        <section id="integrations" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-purple-400 text-xs font-mono font-bold uppercase tracking-wider">
              Connected Stack
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              Works With Your Existing Phone &amp; Tools
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                name: "Twilio Voice & SMS",
                status: "Live",
                desc: "Carrier-grade inbound call routing, speech capture, and automated SMS confirmations."
              },
              {
                name: "Google Calendar & Outlook",
                status: "Live",
                desc: "Syncs appointment requests and sends instant scheduling links to callers."
              },
              {
                name: "HubSpot, Zoho & Webhooks",
                status: "Live",
                desc: "Push captured caller transcripts and lead details directly into your CRM via REST webhooks."
              },
              {
                name: "Dentrix & Open Dental",
                status: "Pilot Sync",
                desc: "Non-PHI front-desk appointment triage designed to keep clinical records separate."
              }
            ].map((item) => (
              <div
                key={item.name}
                className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-white">{item.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Pricing Plans With Transparent Overages */}
        <section id="pricing" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">
              Transparent SaaS Pricing
            </span>
            <h2 className="text-2xl md:text-4xl font-black text-white">
              Predictable Plans With Clear Usage Rates
            </h2>
            <p className="text-xs md:text-sm text-slate-400">
              Every plan includes a 14-day pilot period and transparent per-minute overage pricing—no hidden telephony markups.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Starter",
                price: "$199",
                overage: "$0.35 / extra AI minute",
                desc: "Ideal for solo practitioners & boutique offices",
                features: [
                  "24/7 AI Voice Receptionist",
                  "Automated Call-Recording Disclosure",
                  "300 included AI voice minutes / mo",
                  "$0.35/min overage rate thereafter",
                  "Real-time Telemetry Dashboard"
                ]
              },
              {
                name: "Growth",
                price: "$299",
                popular: true,
                overage: "$0.28 / extra AI minute",
                desc: "Built for busy clinics, brokerages & growing teams",
                features: [
                  "Unlimited Concurrent Inbound Calls",
                  "Calendar & CRM Webhook Integration",
                  "1,000 included AI voice minutes / mo",
                  "$0.28/min overage rate thereafter",
                  "Instant Human Takeover Toggle"
                ]
              },
              {
                name: "Enterprise",
                price: "$599",
                overage: "$0.22 / extra AI minute",
                desc: "For multi-location networks & high-volume desks",
                features: [
                  "Dedicated Twilio SIP Trunking",
                  "Custom Neural Voice & Multi-Language",
                  "3,000 included AI voice minutes / mo",
                  "$0.22/min overage rate thereafter",
                  "Priority Engineer Support"
                ]
              }
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 border flex flex-col justify-between ${
                  plan.popular
                    ? "bg-gradient-to-b from-emerald-950/30 to-[#111827] border-emerald-500 shadow-xl shadow-emerald-500/10"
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
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-white">{plan.price}</span>
                      <span className="text-xs text-slate-400">/month</span>
                    </div>
                    <div className="text-[11px] font-mono text-cyan-400 mt-1">{plan.overage}</div>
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
                  href={`/billing?plan=${plan.name.toLowerCase()}`}
                  className={`mt-6 w-full py-3 rounded-xl text-xs font-extrabold text-center block transition ${
                    plan.popular
                      ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                      : "bg-[#0B0F19] hover:bg-[#1F2937] text-white border border-[#1F2937]"
                  }`}
                >
                  {userEmail ? `Select ${plan.name}` : `Start Pilot With ${plan.name}`}
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Complete FAQ Section */}
        <section className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-slate-400 text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Frequently Asked Questions</span>
            </span>
            <h2 className="text-2xl font-black text-white">Compliance, Pricing &amp; Setup FAQ</h2>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "How does Zyntax AI handle HIPAA and patient privacy for dental clinics?",
                a: "Zyntax AI is built strictly for front-desk scheduling triage (caller name, callback number, and requested appointment time). We do not collect, store, or process Protected Health Information (PHI), medical histories, or diagnostic records."
              },
              {
                q: "Are callers notified that calls are recorded and how do SMS opt-outs work?",
                a: "Yes. Every inbound and outbound AI greeting includes a call-recording disclosure, and every automated SMS includes standard STOP opt-out handling so recipients can unsubscribe immediately."
              },
              {
                q: "What happens if my clinic goes over the included monthly AI minutes?",
                a: "Service never cuts off mid-call. Additional minutes are billed transparently at your plan's flat overage rate ($0.35/min on Starter, $0.28/min on Growth, or $0.22/min on Enterprise), and you can track usage live in your dashboard."
              },
              {
                q: "Do I need to change my existing business phone number?",
                a: "No. Keep your existing business number and enable conditional call forwarding (when busy or unanswered) to your dedicated Zyntax AI number."
              },
              {
                q: "Can my staff take over calls manually at any time?",
                a: "Yes. Your Telemetry Dashboard includes a one-click Human Takeover toggle to route calls straight back to your front desk whenever needed."
              }
            ].map((item, i) => (
              <div
                key={i}
                className="bg-[#111827] border border-[#1F2937] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between text-xs font-bold text-white"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      openFaq === i ? "rotate-180 text-emerald-400" : ""
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-xs text-slate-400 leading-relaxed border-t border-[#1F2937]/60 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer With About, Contact, Privacy & Terms Links */}
      <footer className="border-t border-[#1F2937] py-10 px-5">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="Zyntax AI"
              className="w-6 h-6 rounded object-cover border border-cyan-500/40"
            />
            <span className="font-bold text-slate-300">Zyntax AI</span>
            <span>• Front-Desk Voice &amp; SMS Scheduling Infrastructure</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-slate-400">
            <a href="/about" className="hover:text-white transition">About</a>
            <a href="/contact" className="hover:text-white transition">Contact</a>
            <a href="/privacy" className="hover:text-white transition">Privacy Policy</a>
            <a href="/terms" className="hover:text-white transition">Terms of Service</a>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>TLS Encrypted</span>
            </span>
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>Non-PHI Triage</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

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
  Bot
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

type NicheType = "dental" | "realestate" | "consulting";

interface ScenarioData {
  title: string;
  badge: string;
  caller: string;
  phone: string;
  transcript: { speaker: "Caller" | "Zyntax AI"; text: string }[];
  outcome: string;
  smsSent: string;
}

const SCENARIOS: Record<NicheType, ScenarioData> = {
  dental: {
    title: "Dental Clinic Emergency & Checkup Triage",
    badge: "Dental Receptionist AI",
    caller: "Priya Sharma",
    phone: "+91 98260 44120",
    transcript: [
      {
        speaker: "Zyntax AI",
        text: "Good afternoon! Thank you for calling BrightSmile Dental. All front-desk lines are currently assisting patients—how can I help you today?"
      },
      {
        speaker: "Caller",
        text: "Hi, I have severe tooth sensitivity and need an appointment today if possible."
      },
      {
        speaker: "Zyntax AI",
        text: "I can definitely get you prioritized for an urgent exam. We have a 4:30 PM slot open with Dr. Mehta today. Shall I lock that in and text you the clinic location?"
      },
      {
        speaker: "Caller",
        text: "Yes, 4:30 PM works great. Thank you!"
      }
    ],
    outcome: "Appointment Booked • 4:30 PM Today ($250 Case Value)",
    smsSent: "Confirmed: Dental Exam at 4:30 PM today. Reply R to reschedule."
  },
  realestate: {
    title: "High-Intent Property Buyer & Site Visit Qualification",
    badge: "Real Estate Concierge AI",
    caller: "Rohan Verma",
    phone: "+91 99812 77310",
    transcript: [
      {
        speaker: "Zyntax AI",
        text: "Hello! You've reached Apex Realty Group. Our advisors are currently on site tours. Are you calling about a property listing or looking to schedule a visit?"
      },
      {
        speaker: "Caller",
        text: "I saw your 3BHK listing in Arera Colony and wanted to know if it's still available for a visit this weekend."
      },
      {
        speaker: "Zyntax AI",
        text: "Yes, that unit is still active! Are you looking for personal residence or investment, and does Saturday at 11:00 AM work for a private walkthrough?"
      },
      {
        speaker: "Caller",
        text: "Personal residence, and Saturday 11 AM is perfect."
      }
    ],
    outcome: "Site Visit Scheduled • Sat 11:00 AM ($1,200 Commission Lead)",
    smsSent: "Confirmed: 3BHK Private Walkthrough on Saturday at 11:00 AM."
  },
  consulting: {
    title: "B2B Strategy & Discovery Call Qualification",
    badge: "Consulting Intake AI",
    caller: "Ananya Kapoor",
    phone: "+91 91098 33219",
    transcript: [
      {
        speaker: "Zyntax AI",
        text: "Hi! Thanks for calling ScaleOps Advisory. Our partners are in a client workshop right now. Would you like to book a 15-minute discovery session?"
      },
      {
        speaker: "Caller",
        text: "Yes, we're looking for help automating our outbound sales pipeline next quarter."
      },
      {
        speaker: "Zyntax AI",
        text: "Understood—our B2B automation team handles that directly. I have tomorrow at 2:00 PM IST open on the partner calendar. Should I send the calendar invite?"
      },
      {
        speaker: "Caller",
        text: "Please do, that sounds great."
      }
    ],
    outcome: "Discovery Call Booked • Tomorrow 2:00 PM ($800 Retainer Lead)",
    smsSent: "Calendar Invite Sent: ScaleOps Discovery Call tomorrow at 2:00 PM."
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
  const [calling, setCalling] = useState(false);
  const [callStatus, setCallStatus] = useState<{ ok: boolean; text: string } | null>(null);

  // Missed-Call ROI Calculator State
  const [missedCallsPerWeek, setMissedCallsPerWeek] = useState(18);
  const [avgCaseValue, setAvgCaseValue] = useState(350);
  const [closeRate, setCloseRate] = useState(35);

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

  // Replay conversation step-by-step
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
        setCallStatus({
          ok: true,
          text: data.message || `Dialing ${demoPhone} now! Answer your phone to hear Zyntax AI.`
        });
      } else {
        setCallStatus({
          ok: false,
          text:
            data.error ||
            data.message ||
            "Could not initiate call. Make sure your number is verified in Twilio Trial Caller IDs."
        });
      }
    } catch {
      setCallStatus({ ok: false, text: "Network error triggering live test call." });
    } finally {
      setCalling(false);
    }
  };

  const monthlyMissedCalls = Math.round(missedCallsPerWeek * 4.3);
  const recoveredClients = Math.round(monthlyMissedCalls * (closeRate / 100));
  const monthlyLostRevenue = recoveredClients * avgCaseValue;
  const annualLostRevenue = monthlyLostRevenue * 12;

  const currentScenario = SCENARIOS[selectedNiche];

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 selection:bg-emerald-500/30">
      {/* Sticky Top Navbar: Logo Dropdown on Left, Clean CTA on Right (No Side Three-Dot) */}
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

            {/* Dropdown Menu Opened Only by Clicking Logo */}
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
                      <span>Start 7-Day Free Pilot</span>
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

          {/* Right Side: Clean Action Button Only (No Three-Dot) */}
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
            <span>Sub-500ms Voice AI • Instant Missed-Call Recovery</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-[1.1]">
            Never Lose Another High-Value Client to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Voicemail
            </span>
          </h1>

          <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Zyntax AI answers unanswered business calls in under half a second, qualifies caller intent, books appointments directly onto your calendar, and triggers instant SMS confirmations.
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
              <span>Calculate Lost Revenue</span>
            </a>
          </div>
        </section>

        {/* Section 1: Real Call Scenario (Interactive Transcript + Live Twilio Outbound Dialer) */}
        <section id="real-call-scenario" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
              Real Call Scenario
            </span>
            <h2 className="text-2xl md:text-4xl font-black text-white">
              Experience Live AI Voice Triage
            </h2>
            <p className="text-xs md:text-sm text-slate-400">
              Switch industry personas to inspect how Zyntax AI handles objections and books appointments—or trigger a real call to your own mobile phone.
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
            {/* Left 7 Cols: Interactive Call Transcript Simulation */}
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
                        <span>Replay Call</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Transcript Bubbles */}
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

              {/* Outcome Banner */}
              <div className="bg-[#0B0F19] border border-emerald-500/30 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{currentScenario.outcome}</span>
                </div>
                <div className="text-[11px] font-mono text-slate-400 pl-6">
                  SMS Triggered: &ldquo;{currentScenario.smsSent}&rdquo;
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Live Twilio Outbound Test Dialer */}
            <div className="lg:col-span-5 bg-gradient-to-b from-[#111827] to-[#0B0F19] border border-[#1F2937] rounded-2xl p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <PhoneForwarded className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-white">Test Live AI Call on Your Phone</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Enter your mobile number below. Our Twilio voice engine will dial you immediately with the{" "}
                  <span className="text-emerald-400 font-semibold capitalize">{selectedNiche}</span> receptionist persona.
                </p>
              </div>

              <form onSubmit={handleTriggerLiveCall} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                    Mobile Number (Include Country Code, e.g. +91)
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

                <button
                  type="submit"
                  disabled={calling}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  {calling ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Initiating Twilio Call...</span>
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
                <span>Powered by Twilio Voice &amp; Zyntax Low-Latency Neural TTS</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Missed-Call ROI Calculator */}
        <section id="roi-calculator" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider">
              Interactive Revenue Leak Audit
            </span>
            <h2 className="text-2xl md:text-4xl font-black text-white">
              Missed-Call ROI Calculator
            </h2>
            <p className="text-xs md:text-sm text-slate-400">
              85% of callers who reach voicemail never leave a message—they call your next competitor on Google. Slide to calculate your recoverable pipeline.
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
                  max={120}
                  value={missedCallsPerWeek}
                  onChange={(e) => setMissedCallsPerWeek(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                  <span>2 calls</span>
                  <span>60 calls</span>
                  <span>120 calls</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">Average Client / Treatment / Deal Value</span>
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
                <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                  <span>$100</span>
                  <span>$2,500</span>
                  <span>$5,000</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">AI Booking Conversion Rate</span>
                  <span className="font-mono font-bold text-amber-400">{closeRate}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={65}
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
                  Monthly Recovered Pipeline
                </div>
                <div className="text-4xl md:text-5xl font-black text-emerald-400 font-mono">
                  ${monthlyLostRevenue.toLocaleString()}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#1F2937] text-xs">
                <div>
                  <div className="text-slate-500 text-[11px]">Recovered Clients / Mo</div>
                  <div className="font-bold text-white font-mono text-base">+{recoveredClients}</div>
                </div>
                <div>
                  <div className="text-slate-500 text-[11px]">Annualized Impact</div>
                  <div className="font-bold text-cyan-400 font-mono text-base">
                    ${annualLostRevenue.toLocaleString()}
                  </div>
                </div>
              </div>

              <a
                href={userEmail ? "/dashboard" : "/signup"}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition"
              >
                <span>{userEmail ? "Open Live Console" : "Capture This Revenue Free"}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* How It Works Architecture */}
        <section className="space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
              Zero-Friction Deployment
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white">
              Live on Your Existing Number in 3 Minutes
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                step: "01",
                title: "Conditional Call Forwarding",
                desc: "Keep your existing clinic or office number. Forward only unanswered or after-hours calls to your dedicated Zyntax AI line."
              },
              {
                icon: Zap,
                step: "02",
                title: "Sub-500ms AI Triage",
                desc: "Zyntax AI greets callers naturally, answers FAQs, qualifies urgency, and filters spam calls automatically."
              },
              {
                icon: MessageSquare,
                step: "03",
                title: "Calendar & Instant SMS Sync",
                desc: "Confirmed appointments sync to your calendar while the caller receives an instant SMS confirmation link."
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-500">STEP {item.step}</span>
                  </div>
                  <h3 className="font-bold text-base text-white">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Pricing Plans */}
        <section id="pricing" className="scroll-mt-24 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-amber-400 text-xs font-mono font-bold uppercase tracking-wider">
              SaaS Subscription Tiers
            </span>
            <h2 className="text-2xl md:text-4xl font-black text-white">
              Pays for Itself With One Recovered Client
            </h2>
            <p className="text-xs md:text-sm text-slate-400">
              Start with a 7-day free pilot. Upgrade, downgrade, or cancel anytime with one click.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Starter",
                price: "$199",
                desc: "Ideal for solo practitioners & boutique offices",
                features: [
                  "24/7 AI Voice Receptionist",
                  "Instant Missed-Call SMS Auto-Reply",
                  "Up to 300 AI voice minutes / mo",
                  "Real-time Telemetry Dashboard"
                ]
              },
              {
                name: "Growth",
                price: "$299",
                popular: true,
                desc: "Built for busy clinics, brokerages & growing teams",
                features: [
                  "Unlimited Concurrent Inbound Calls",
                  "Direct Calendar & CRM Webhook Sync",
                  "Custom Industry Triage Personas",
                  "Up to 1,000 AI voice minutes / mo",
                  "Instant Human Takeover Toggle"
                ]
              },
              {
                name: "Enterprise",
                price: "$599",
                desc: "For multi-location networks & high-volume desks",
                features: [
                  "Dedicated Twilio SIP Trunking",
                  "Custom Neural Voice & Multi-Language",
                  "Up to 3,000 AI voice minutes / mo",
                  "Priority 24/7 Security & Solutions Support"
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
                  href={`/billing?plan=${plan.name.toLowerCase()}`}
                  className={`mt-6 w-full py-3 rounded-xl text-xs font-extrabold text-center block transition ${
                    plan.popular
                      ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                      : "bg-[#0B0F19] hover:bg-[#1F2937] text-white border border-[#1F2937]"
                  }`}
                >
                  {userEmail ? `Upgrade to ${plan.name}` : `Choose ${plan.name} Plan`}
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-slate-400 text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Frequently Asked Questions</span>
            </span>
            <h2 className="text-2xl font-black text-white">Common Deployment Questions</h2>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "Do I need to change my existing business phone number?",
                a: "No. You keep your current phone number and simply turn on conditional call forwarding (when busy or unanswered after 3 rings) to your dedicated Zyntax AI number."
              },
              {
                q: "Can my staff take over a call manually anytime?",
                a: "Yes. Inside your live Telemetry Dashboard, the Human Takeover toggle lets you pause AI auto-answering or route urgent callers straight to your front desk."
              },
              {
                q: "How fast does Zyntax AI respond during a live call?",
                a: "Our voice pipeline processes speech and responds in under 500 milliseconds, ensuring natural back-and-forth conversation without awkward robotic delays."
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

      {/* Footer */}
      <footer className="border-t border-[#1F2937] py-8 px-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="Zyntax AI"
              className="w-6 h-6 rounded object-cover border border-cyan-500/40"
            />
            <span className="font-bold text-slate-300">Zyntax AI</span>
            <span>• Automated Lead-Retention Infrastructure</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>SOC2-Ready Encryption</span>
            </span>
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>99.9% Telephony Uptime</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

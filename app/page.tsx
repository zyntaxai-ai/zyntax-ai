"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import {
  Phone,
  ShieldCheck,
  ArrowRight,
  CheckCircle,
  Play,
  Square,
  CreditCard,
  MessageSquare,
  ChevronDown,
  X,
  Lock,
  Bot,
  Send,
  Stethoscope,
  RefreshCw,
  Database,
  BrainCircuit,
  Sparkles,
  LayoutDashboard,
  Clock,
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export default function ZyntaxAILanding() {
  // Auth Session State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [authChecked, setAuthChecked] = useState<boolean>(false);

  // Dropdown Menu triggered by clicking "Zyntax AI"
  const [brandMenuOpen, setBrandMenuOpen] = useState<boolean>(false);
  const brandMenuRef = useRef<HTMLDivElement>(null);

  // Voice Style & Demo State (US English Standard + Optional Spanish/Bilingual)
  const [voiceTone, setVoiceTone] = useState<"Warm & Empathetic" | "Crisp & Direct">(
    "Warm & Empathetic"
  );
  const [selectedDemo, setSelectedDemo] = useState<"emergency" | "recall">("emergency");
  const [playingSample, setPlayingSample] = useState<"emergency" | "recall" | null>(null);

  // Live Demo Call Trigger State
  const [demoPhone, setDemoPhone] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [callStatus, setCallStatus] = useState<"idle" | "calling" | "sent">("idle");
  const [callError, setCallError] = useState<string | null>(null);

  // Transparent Revenue Estimator State (USD)
  const [missedCallsPerWeek, setMissedCallsPerWeek] = useState<number>(25);
  const [inactivePatientsCount, setInactivePatientsCount] = useState<number>(800);
  const [avgTreatmentValue, setAvgTreatmentValue] = useState<number>(450);

  // FAQ State (All answers visible by default, still toggleable)
  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({
    0: true,
    1: true,
    2: true,
    3: true,
  });

  // Floating "Ask AI" Widget State
  const [askAiOpen, setAskAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    {
      role: "ai",
      text: "Hello! I am Zyntax AI's Dental Practice Assistant. Ask me about calendar integrations, optional deposits, or our 7-day pilot.",
    },
  ]);

  // Contact / Pilot & Legal Modals State
  const [pilotModalOpen, setPilotModalOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(null);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    phone: "",
    niche: "US Dental Practice",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success?: boolean; text?: string } | null>(
    null
  );

  // Verify Supabase Session on Mount
  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(!!data.session);
      setAuthChecked(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
      setAuthChecked(true);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Close Brand Dropdown on Outside Click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (brandMenuRef.current && !brandMenuRef.current.contains(e.target as Node)) {
        setBrandMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Mandatory Auth-First Routing
  const handleStartFreeConsole = () => {
    if (isLoggedIn) {
      window.location.assign("/dashboard");
    } else {
      window.location.assign("/login?mode=signup&next=/dashboard");
    }
  };

  const handlePlanCheckout = (planName: string, amountUsd: number) => {
    const billingTarget = `/billing?plan=${encodeURIComponent(planName)}&amount=${amountUsd}`;
    if (isLoggedIn) {
      window.location.assign(billingTarget);
    } else {
      window.location.assign(`/login?mode=signup&next=${encodeURIComponent(billingTarget)}`);
    }
  };

  // Trigger Live AI Demo Call
  const handleTriggerDemoCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoPhone || !consentChecked) return;
    setCallStatus("calling");
    setCallError(null);

    try {
      const formattedPhone = demoPhone.trim().startsWith("+")
        ? demoPhone.trim()
        : `+1${demoPhone.trim().replace(/\D/g, "")}`;

      const res = await fetch("/api/demo-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: formattedPhone,
          scenario: selectedDemo,
          style: voiceTone,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setCallStatus("sent");
      } else {
        setCallStatus("idle");
        setCallError(data.error || "Unable to connect call. Verify your number in Twilio.");
      }
    } catch {
      setCallStatus("idle");
      setCallError("Network error: Could not reach /api/demo-call.");
    }
  };

  // Real Gemini API Connection for "Ask AI"
  const handleAskAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim() || aiLoading) return;

    const userQ = aiInput.trim();
    setAiMessages((prev) => [...prev, { role: "user", text: userQ }]);
    setAiInput("");
    setAiLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userQ }),
      });

      const data = await res.json();

      if (res.ok && data.reply) {
        setAiMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
      } else {
        setAiMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text: `API Error: ${data.error || "Please check GEMINI_API_KEY in Vercel."}`,
          },
        ]);
      }
    } catch {
      setAiMessages((prev) => [
        ...prev,
        { role: "ai", text: "Network error: Could not reach /api/chat." },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // Contact / Pilot Form Submit
  const handlePilotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitResult(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitResult({
          success: true,
          text: data.message || "Pilot application received! We will reach out shortly.",
        });
        setFormState({
          name: "",
          email: "",
          phone: "",
          niche: "US Dental Practice",
          message: "",
        });
      } else {
        setSubmitResult({ success: false, text: data.error || "Failed to submit request." });
      }
    } catch {
      setSubmitResult({ success: false, text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  // Transparent Estimator Calculations (Assumptions shown explicitly in UI)
  const monthlyMissedCalls = missedCallsPerWeek * 4;
  const estInboundBookings = Math.round(monthlyMissedCalls * 0.4); // 40% conversion assumption
  const estRecallBookings = Math.round(inactivePatientsCount * 0.04); // 4% recall conversion assumption
  const totalEstChairs = estInboundBookings + estRecallBookings;
  const estMonthlyRevenue = totalEstChairs * avgTreatmentValue;

  const toggleFaq = (idx: number) => {
    setOpenFaqs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const faqs = [
    {
      q: "What counts as a 'confirmed booking' toward my monthly plan cap?",
      a: "A confirmed booking is a scheduled patient appointment written to your connected calendar with an SMS confirmation sent. Spam calls, wrong numbers, general price inquiries, and reschedules never count against your monthly cap.",
    },
    {
      q: "What happens if my practice exceeds 150 or 500 bookings in a month?",
      a: "Your AI receptionist never stops answering calls. Additional confirmed bookings above your tier cap are billed at a flat $2.50 per booking, or you can upgrade to the next monthly tier at any time with zero downtime.",
    },
    {
      q: "Are booking deposits required for every patient call?",
      a: "No—deposits are 100% optional and configurable per appointment type. Most practices disable deposits for urgent toothache or emergency visits so patients book without friction, and enable optional $25–$50 Stripe deposits only for cosmetic consults or long hygiene blocks.",
    },
    {
      q: "Which practice management systems and calendars do you integrate with today?",
      a: "Two-way calendar sync with Google Calendar, Outlook, and Cal.com is live today, along with CSV/webhook import for inactive patient recall lists. Native Dentrix, Open Dental, and Tab32 connectors are currently in private beta.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black relative overflow-x-hidden">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[130px]" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-cyan-500/5 rounded-full blur-[120px]" />
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#05080c]/85 border-b border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Left: Interactive Zyntax AI Brand Trigger */}
          <div className="relative flex items-center space-x-3" ref={brandMenuRef}>
            <button
              type="button"
              onClick={() => setBrandMenuOpen((prev) => !prev)}
              aria-label="Toggle Zyntax AI Navigation"
              className="group flex items-center space-x-2.5 px-2.5 py-1.5 rounded-xl hover:bg-[#0d141c] border border-transparent hover:border-emerald-500/30 transition-all focus:outline-none"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/25">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-4 h-4 text-black"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 7h14L5 17h14" />
                </svg>
              </div>
              <span className="text-lg font-extrabold tracking-tight text-white group-hover:text-emerald-400 transition">
                Zyntax AI
              </span>
              <span className="flex items-center space-x-0.5 pl-1 opacity-70 group-hover:opacity-100 transition">
                <span className="w-1 h-1 rounded-full bg-emerald-400" />
                <span className="w-1 h-1 rounded-full bg-emerald-400" />
                <span className="w-1 h-1 rounded-full bg-emerald-400" />
              </span>
            </button>

            {brandMenuOpen && (
              <div className="absolute left-0 top-13 w-64 rounded-2xl bg-[#0b1118]/95 backdrop-blur-2xl border border-emerald-500/30 shadow-[0_24px_60px_rgba(0,0,0,0.9)] p-2 z-50">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-400/80 border-b border-slate-800/80 mb-1 flex items-center justify-between">
                  <span>Quick Navigation</span>
                  <span>Dental</span>
                </div>

                <a
                  href="#integrations"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Integrations &amp; Roadmap</span>
                </a>

                <a
                  href="#pilot"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Founding Pilot Cohort</span>
                </a>

                <a
                  href="#roi"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Revenue Estimator</span>
                </a>

                <a
                  href="#pricing"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Plans &amp; Pricing</span>
                </a>

                <a
                  href="#faq"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>FAQ</span>
                </a>
              </div>
            )}

            <span className="hidden md:inline-flex items-center space-x-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>For US Dental Practices</span>
            </span>
          </div>

          {/* Right: Smart Auth Action */}
          <div className="flex items-center space-x-3">
            {authChecked &&
              (isLoggedIn ? (
                <>
                  <Link
                    href="/billing"
                    className="hidden sm:inline-flex px-3.5 py-2 rounded-xl bg-[#0d141c] border border-slate-800 hover:border-emerald-500/40 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
                  >
                    Plans &amp; Billing
                  </Link>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm transition shadow-lg shadow-emerald-500/20"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Open Console</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/login?mode=signup&next=/dashboard"
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm transition shadow-lg shadow-emerald-500/20"
                  >
                    Start Free Pilot
                  </Link>
                </>
              ))}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0d141c] border border-emerald-500/30 text-xs font-medium text-emerald-400 shadow-sm">
              <Clock className="w-3.5 h-3.5" />
              <span>Sub-800ms Voice Response • TCPA-Compliant SMS &amp; Call Flow</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.08]">
              Turn Missed Dental Calls &amp; Recalls Into{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Booked Clinic Chairs.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Built specifically for US dental practices. Zyntax AI answers inbound calls in under
              800ms, triages urgent toothaches, schedules appointments directly to your calendar,
              and sends instant SMS directions with optional deposit links.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-[#0b1118]/90 border border-slate-800/90 hover:border-emerald-500/30 rounded-2xl p-4 transition">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm mb-1.5">
                  <Stethoscope className="w-4 h-4" />
                  <span>24/7 Triage &amp; Calendar Sync</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Routes urgent pain calls to on-call staff, books open chairs in Google Calendar
                  or Cal.com, and runs 6-month recall outreach.
                </p>
              </div>

              <div className="bg-[#0b1118]/90 border border-slate-800/90 hover:border-emerald-500/30 rounded-2xl p-4 transition">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm mb-1.5">
                  <CreditCard className="w-4 h-4" />
                  <span>Optional Deposits by Visit Type</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Keep emergency bookings deposit-free, or trigger optional Stripe deposit links
                  for high-value cosmetic &amp; implant consults.
                </p>
              </div>
            </div>

            {/* Single Clear Primary CTA (Removes confusing secondary sign-in button) */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleStartFreeConsole}
                className="px-7 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition flex items-center space-x-2 shadow-lg shadow-emerald-500/20"
              >
                <span>{isLoggedIn ? "Open Closer Console" : "Start 7-Day Free Pilot"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#pricing"
                className="px-6 py-4 rounded-xl bg-[#0b1118] border border-slate-800 hover:border-emerald-500/40 text-slate-200 font-semibold text-sm transition"
              >
                View Plans ($349/mo)
              </a>
            </div>

            <p className="text-xs text-slate-500">
              <strong className="text-slate-300">Pilot terms:</strong> Account creation required to
              access your console. No credit card charged today; cancel anytime during your 7-day
              trial.
            </p>
          </div>

          {/* Right Column: Interactive Sample & Live Call Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#0b1118]/95 backdrop-blur-xl border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.65)]">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Hear Sample Calls or Test on Your Phone
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Preview a dental patient call flow or trigger a live demo call to your phone
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-emerald-400" />
                </div>
              </div>

              {/* Sample Call Preview Box */}
              <div className="bg-[#070b10] border border-slate-800/80 rounded-2xl p-4 mb-5">
                <div className="text-xs font-semibold text-slate-300 mb-3 flex items-center justify-between">
                  <span>Sample Call Transcript Preview (No Phone Needed)</span>
                  {playingSample && (
                    <span className="text-emerald-400 animate-pulse text-[11px]">
                      Viewing Sample...
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPlayingSample(playingSample === "emergency" ? null : "emergency")
                    }
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-2 transition ${
                      playingSample === "emergency"
                        ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
                        : "bg-[#0d141c] border-slate-800 text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    {playingSample === "emergency" ? (
                      <Square className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>Urgent Toothache Triage</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPlayingSample(playingSample === "recall" ? null : "recall")}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-2 transition ${
                      playingSample === "recall"
                        ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
                        : "bg-[#0d141c] border-slate-800 text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    {playingSample === "recall" ? (
                      <Square className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>6-Month Hygiene Recall</span>
                  </button>
                </div>

                {playingSample && (
                  <div className="mt-3 p-3 rounded-xl bg-[#0d141c] border border-emerald-500/20 text-xs text-slate-300 space-y-1.5 font-mono">
                    {playingSample === "emergency" ? (
                      <>
                        <p className="text-emerald-400">
                          AI: &ldquo;Hi! Thanks for calling Oakridge Dental. How can I help you
                          today?&rdquo;
                        </p>
                        <p className="text-slate-400">
                          Patient: &ldquo;I cracked a tooth and have severe pain—can I come in
                          today?&rdquo;
                        </p>
                        <p className="text-emerald-400">
                          AI: &ldquo;Dr. Miller has an urgent opening at 4:30 PM today. I&apos;ve
                          reserved that chair with no deposit required and texted you our clinic
                          address and intake link.&rdquo;
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-emerald-400">
                          AI: &ldquo;Hi Sarah, quick reminder from Oakridge Dental—you&apos;re due
                          for your 6-month cleaning.&rdquo;
                        </p>
                        <p className="text-slate-400">
                          Patient: &ldquo;Can we book Thursday at 11 AM?&rdquo;
                        </p>
                        <p className="text-emerald-400">
                          AI: &ldquo;You&apos;re confirmed for Thursday at 11:00 AM. I&apos;ve
                          sent the calendar invite and directions to your phone!&rdquo;
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Demo Scenario Selector Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                <button
                  type="button"
                  onClick={() => setSelectedDemo("emergency")}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    selectedDemo === "emergency"
                      ? "bg-emerald-500/10 border-emerald-500"
                      : "bg-[#070b10] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="text-xs font-bold text-emerald-400 mb-1">
                    Urgent Care Chair Booking
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Pain triage, instant slot lock + SMS directions
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDemo("recall")}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    selectedDemo === "recall"
                      ? "bg-emerald-500/10 border-emerald-500"
                      : "bg-[#070b10] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="text-xs font-bold text-emerald-400 mb-1">
                    Inactive Patient Reactivation
                  </div>
                  <div className="text-[11px] text-slate-400">
                    6-month recall outreach + calendar sync
                  </div>
                </button>
              </div>

              {/* Receptionist Persona Toggle */}
              <div className="bg-[#070b10] border border-slate-800 rounded-xl px-4 py-2.5 flex items-center justify-between mb-5">
                <span className="text-xs text-slate-400 font-medium">Receptionist Tone:</span>
                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => setVoiceTone("Warm & Empathetic")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      voiceTone === "Warm & Empathetic"
                        ? "bg-emerald-500 text-black"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Warm &amp; Empathetic
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceTone("Crisp & Direct")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      voiceTone === "Crisp & Direct"
                        ? "bg-emerald-500 text-black"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Crisp &amp; Direct
                  </button>
                </div>
              </div>

              {/* Live Phone Call Trigger Form */}
              <form onSubmit={handleTriggerDemoCall} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    US Phone Number (e.g., +1 415 555 0199)
                  </label>
                  <input
                    type="tel"
                    required
                    value={demoPhone}
                    onChange={(e) => setDemoPhone(e.target.value)}
                    placeholder="+1 415 555 0199"
                    className="w-full px-4 py-3 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <label className="flex items-start space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 accent-emerald-500 rounded"
                  />
                  <span className="text-[11px] text-slate-400 leading-relaxed">
                    Under TCPA guidelines, I consent to receive an automated demo call and SMS
                    follow-up from Zyntax AI. All calls disclose AI assistance.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={callStatus === "calling"}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-black font-bold text-sm transition flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/15"
                >
                  <Phone className="w-4 h-4" />
                  <span>
                    {callStatus === "calling"
                      ? "Dialing Your Phone..."
                      : `Call My Phone — ${
                          selectedDemo === "emergency" ? "Urgent Care Demo" : "Recall Demo"
                        }`}
                  </span>
                </button>

                {callStatus === "sent" && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold text-center">
                    ✓ Zyntax AI ({voiceTone}) is calling {demoPhone} now!
                  </div>
                )}

                {callError && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold text-center">
                    ✕ {callError}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Honest Integration Status Section (Live vs. Beta clearly labeled) */}
      <section
        id="integrations"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            VERIFIED WORKFLOW INTEGRATIONS
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            Built Into Your Practice&apos;s Front-Desk Workflow
          </h2>
          <p className="text-slate-400 mt-2 max-w-2xl mx-auto text-sm sm:text-base">
            Transparent status of what works out of the box today and what is currently in beta.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-[#0b1118] border border-slate-800/80 rounded-2xl p-6 hover:border-emerald-500/40 transition">
            <div className="flex items-center justify-between mb-3">
              <Database className="w-6 h-6 text-emerald-400" />
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                Live Today
              </span>
            </div>
            <h3 className="text-base font-bold text-white mb-2">Two-Way Calendar Sync</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Real-time availability check and instant appointment booking with Google Calendar,
              Outlook Calendar, and Cal.com.
            </p>
          </div>

          <div className="bg-[#0b1118] border border-slate-800/80 rounded-2xl p-6 hover:border-emerald-500/40 transition">
            <div className="flex items-center justify-between mb-3">
              <MessageSquare className="w-6 h-6 text-emerald-400" />
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                Live Today
              </span>
            </div>
            <h3 className="text-base font-bold text-white mb-2">Post-Call SMS &amp; Optional Stripe</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automatically texts clinic map directions, intake forms, and optional Stripe deposit
              links configured per appointment type.
            </p>
          </div>

          <div className="bg-[#0b1118] border border-slate-800/80 rounded-2xl p-6 hover:border-amber-500/40 transition">
            <div className="flex items-center justify-between mb-3">
              <RefreshCw className="w-6 h-6 text-amber-400" />
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                In Beta
              </span>
            </div>
            <h3 className="text-base font-bold text-white mb-2">Dentrix, Open Dental &amp; Tab32</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Direct PMS write-back is currently in private beta. Practices can import/export
              patient recall lists via CSV or webhook today.
            </p>
          </div>

          <div className="bg-[#0b1118] border border-slate-800/80 rounded-2xl p-6 hover:border-emerald-500/40 transition">
            <div className="flex items-center justify-between mb-3">
              <BrainCircuit className="w-6 h-6 text-emerald-400" />
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">
                Live Today
              </span>
            </div>
            <h3 className="text-base font-bold text-white mb-2">Custom Clinic FAQ Trainer</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Review escalated patient questions in your console and update your clinic&apos;s
              accepted insurance and pricing answers in one click.
            </p>
          </div>
        </div>
      </section>

      {/* Transparent Founding Pilot Cohort Section (Honest Early-Stage Proof) */}
      <section
        id="pilot"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/60"
      >
        <div className="bg-gradient-to-r from-[#0b1118] via-[#0e1822] to-[#0b1118] border border-emerald-500/30 rounded-3xl p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Q4 FOUNDING PILOT COHORT • 3 CLINIC SPOTS OPEN
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Partner With Us for a Documented 7-Day Front-Desk Pilot
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              We are onboarding 3 US dental practices this month for hands-on setup, custom call
              routing, and verified 30-day call recovery tracking—with zero upfront fees.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={handleStartFreeConsole}
              className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm text-center transition"
            >
              Claim Founding Pilot Spot
            </button>
            <button
              type="button"
              onClick={() => setPilotModalOpen(true)}
              className="px-6 py-3.5 rounded-xl bg-[#070b10] border border-slate-700 hover:border-emerald-500/40 text-white font-semibold text-sm text-center transition"
            >
              Request Custom Walkthrough
            </button>
          </div>
        </div>
      </section>

      {/* Transparent Revenue Estimator (Assumptions Explicitly Shown) */}
      <section id="roi" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-6 sm:p-10">
          <div className="mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Practice Revenue Estimator
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Estimate Your Monthly Recovered Chair Revenue
            </h2>
            <p className="text-xs text-slate-400 mt-1.5">
              Adjust your practice numbers below to model potential recovered revenue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                  <span className="text-slate-300">Missed / After-Hours Calls Per Week</span>
                  <span className="text-emerald-400">{missedCallsPerWeek} calls/wk</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={120}
                  value={missedCallsPerWeek}
                  onChange={(e) => setMissedCallsPerWeek(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                  <span className="text-slate-300">Inactive Patients Due for 6-Month Recall</span>
                  <span className="text-emerald-400">
                    {inactivePatientsCount.toLocaleString("en-US")} patients
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={5000}
                  step={100}
                  value={inactivePatientsCount}
                  onChange={(e) => setInactivePatientsCount(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                  <span className="text-slate-300">Avg. Patient Visit / Treatment Value</span>
                  <span className="text-emerald-400">${avgTreatmentValue}</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={2500}
                  step={50}
                  value={avgTreatmentValue}
                  onChange={(e) => setAvgTreatmentValue(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-[#070b10] border border-emerald-500/30 rounded-2xl p-6 text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Estimated Monthly Revenue Opportunity
              </div>
              <div className="text-4xl sm:text-5xl font-extrabold text-emerald-400 my-3">
                ~${estMonthlyRevenue.toLocaleString("en-US")}
                <span className="text-base font-normal text-slate-400">/mo</span>
              </div>
              <p className="text-xs text-slate-300 mb-3">
                Est. <strong>{totalEstChairs} additional booked chairs/mo</strong> (
                {estInboundBookings} from missed calls + {estRecallBookings} from inactive recalls)
              </p>
              <div className="p-2.5 rounded-xl bg-[#0b1118] border border-slate-800/80 text-[11px] text-slate-400 mb-5">
                <strong>Model assumptions:</strong> ~40% booking rate on missed inbound calls (
                {monthlyMissedCalls}/mo) and ~4% booking rate on inactive recall outreach. Actual
                results vary by practice specialty and call volume.
              </div>
              <button
                type="button"
                onClick={handleStartFreeConsole}
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition"
              >
                Test With 7-Day Free Pilot
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Honest Monthly Tiered Pricing With Clear Caps & Overage Rules */}
      <section
        id="pricing"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            TRANSPARENT MONTHLY PLANS • NO PER-MINUTE METERS
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            Predictable Monthly Tiers Based on Confirmed Bookings
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl mx-auto">
            Every plan starts with a 7-day free pilot. Only scheduled calendar appointments count
            toward your monthly cap—spam and general questions are always free.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Plan 1: $349 */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Solo Practice</h3>
              <p className="text-xs text-slate-400 mb-6">
                For single-doctor offices capturing missed &amp; after-hours calls.
              </p>
              <div className="text-4xl font-extrabold text-white mb-6">
                $349
                <span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Up to 150 confirmed bookings/mo ($2.50/booking after cap)</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>24/7 AI Voice Receptionist + Instant SMS Confirmations</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Two-Way Google Calendar, Outlook &amp; Cal.com Sync</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Solo Practice", 349)}
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center text-sm transition flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Start 7-Day Free Pilot</span>
            </button>
          </div>

          {/* Plan 2: $599 */}
          <div className="bg-[#0b1118] border-2 border-emerald-500 rounded-3xl p-8 flex flex-col justify-between relative shadow-2xl shadow-emerald-500/15">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 bg-emerald-500 text-black text-xs font-extrabold rounded-full">
              MOST POPULAR
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Multi-Chair Growth</h3>
              <p className="text-xs text-slate-400 mb-6">
                For busy practices adding inactive patient recalls &amp; optional deposits.
              </p>
              <div className="text-4xl font-extrabold text-white mb-6">
                $599
                <span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Up to 500 confirmed bookings/mo ($2.50/booking after cap)</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Automated 6-Month Inactive Patient Recall Campaigns</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Optional Stripe Booking Deposits (Per Visit Type)</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Early Access to Dentrix &amp; Open Dental Beta Sync</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Multi-Chair Growth", 599)}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-center text-sm transition flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/20"
            >
              <CreditCard className="w-4 h-4" />
              <span>Start 7-Day Free Pilot</span>
            </button>
          </div>

          {/* Plan 3: $2,499 */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Dental Group / DSO</h3>
              <p className="text-xs text-slate-400 mb-6">
                For multi-location dental groups needing centralized routing.
              </p>
              <div className="text-4xl font-extrabold text-white mb-6">
                $2,499
                <span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Up to 2,500 confirmed bookings/mo across up to 10 locations</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Multi-Location Call Routing &amp; Consolidated Console</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Custom Webhook &amp; Priority PMS Integration Support</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Dental Group / DSO", 2499)}
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center text-sm transition flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Start DSO Pilot</span>
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section (All 4 Answers Expanded & Readable Immediately) */}
      <section
        id="faq"
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/60"
      >
        <h2 className="text-3xl font-bold text-white text-center mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = !!openFaqs[idx];
            return (
              <div
                key={idx}
                className="bg-[#0b1118] border border-slate-800 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between font-semibold text-white text-sm sm:text-base"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-emerald-400 transition-transform shrink-0 ml-4 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-300 leading-relaxed border-t border-slate-800/50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Honest Security & Compliance Footer */}
      <footer className="border-t border-slate-800/80 py-10 px-4 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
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
            <span className="text-base font-extrabold text-white">Zyntax AI</span>
            <span className="text-slate-500">• AI Front-Desk Automation for US Dental Practices</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 font-medium">
            <button
              type="button"
              onClick={() => setPilotModalOpen(true)}
              className="hover:text-emerald-400 transition"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("terms")}
              className="hover:text-emerald-400 transition"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("privacy")}
              className="hover:text-emerald-400 transition"
            >
              Privacy Policy
            </button>
            <span className="flex items-center space-x-1 text-slate-500">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>TLS 1.3 &amp; AES-256 Encrypted</span>
            </span>
          </div>
        </div>
      </footer>

      {/* Floating "Ask AI" Button & Drawer */}
      <div className="fixed bottom-5 right-5 z-50">
        {askAiOpen ? (
          <div className="w-80 sm:w-96 bg-[#0b1118] border border-emerald-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-emerald-500 text-black flex items-center justify-between">
              <div className="flex items-center space-x-2 font-bold text-sm">
                <Bot className="w-4 h-4" />
                <span>Ask Zyntax AI</span>
              </div>
              <button
                onClick={() => setAskAiOpen(false)}
                aria-label="Close Ask AI"
                className="text-black/80 hover:text-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 h-64 overflow-y-auto space-y-3 text-xs">
              {aiMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl leading-relaxed ${
                    msg.role === "ai"
                      ? "bg-[#070b10] border border-slate-800 text-slate-200"
                      : "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 ml-6"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {aiLoading && (
                <div className="p-3 rounded-xl bg-[#070b10] border border-slate-800 text-emerald-400 animate-pulse">
                  Thinking...
                </div>
              )}
            </div>

            <form
              onSubmit={handleAskAiSubmit}
              className="p-3 border-t border-slate-800 flex items-center space-x-2 bg-[#070b10]"
            >
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                disabled={aiLoading}
                placeholder="Ask about pricing caps, calendar sync..."
                className="flex-1 bg-[#0b1118] border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={aiLoading}
                aria-label="Send message"
                className="p-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-black transition"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        ) : (
          <button
            onClick={() => setAskAiOpen(true)}
            className="px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm shadow-xl shadow-emerald-500/20 flex items-center space-x-2 transition"
          >
            <Bot className="w-4 h-4" />
            <span>Ask AI</span>
          </button>
        )}
      </div>

      {/* Contact / Custom Walkthrough Modal */}
      {pilotModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl">
            <button
              onClick={() => {
                setPilotModalOpen(false);
                setSubmitResult(null);
              }}
              aria-label="Close modal"
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white mb-1">Request Pilot Walkthrough</h3>
            <p className="text-xs text-slate-400 mb-6">
              Share your practice details and we will configure a custom dental call flow for your
              clinic.
            </p>

            <form onSubmit={handlePilotSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Doctor / Practice Manager Name *
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Dr. Sarah Miller"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Practice Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="dr@oakridgedental.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Practice Phone
                  </label>
                  <input
                    type="tel"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    placeholder="+1 415 555 0199"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Practice Setup &amp; Goals *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="3-chair general & cosmetic practice using Google Calendar / Dentrix..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {submitResult && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold ${
                    submitResult.success
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                  }`}
                >
                  {submitResult.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-bold text-sm transition"
              >
                {submitting ? "Sending..." : "Submit Request"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Terms & Privacy Policy Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl">
            <button
              onClick={() => setLegalModal(null)}
              aria-label="Close legal notice"
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white mb-3">
              {legalModal === "terms" ? "Terms of Service" : "Privacy Policy"}
            </h3>

            <div className="text-xs text-slate-300 space-y-3 leading-relaxed max-h-72 overflow-y-auto pr-1">
              {legalModal === "terms" ? (
                <>
                  <p>
                    Welcome to Zyntax AI. By accessing or using our AI Voice &amp; SMS Receptionist
                    platform, you agree to comply with applicable US telecommunications (TCPA) and
                    patient consent laws.
                  </p>
                  <p>
                    <strong>Pilot &amp; Billing:</strong> 7-day pilots carry zero upfront charges.
                    Monthly tier billing begins only when you explicitly activate a paid plan in
                    your Billing portal. Confirmed bookings exceeding your monthly plan cap are
                    billed at $2.50 per confirmed booking.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Zyntax AI protects practice and patient call data with TLS 1.3 encryption in
                    transit and AES-256 encryption at rest. We do not sell or share patient data
                    with third parties.
                  </p>
                  <p>
                    Note: During our early pilot phase, practices should avoid transmitting
                    protected health information (PHI) beyond basic appointment scheduling details
                    unless a formal Business Associate Agreement (BAA) has been executed. Contact{" "}
                    <span className="text-emerald-400">zyntaxai@gmail.com</span> for compliance
                    inquiries.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

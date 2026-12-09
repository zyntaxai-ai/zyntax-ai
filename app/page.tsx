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

  // Voice Style & Demo State
  const [voiceStyle, setVoiceStyle] = useState<"English" | "Hinglish">("English");
  const [selectedDemo, setSelectedDemo] = useState<"emergency" | "recall">("emergency");
  const [playingSample, setPlayingSample] = useState<"emergency" | "recall" | null>(null);

  // Live Demo Call Trigger State
  const [demoPhone, setDemoPhone] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [callStatus, setCallStatus] = useState<"idle" | "calling" | "sent">("idle");
  const [callError, setCallError] = useState<string | null>(null);

  // Outcome-Focused ROI Calculator State (USD)
  const [missedCallsPerWeek, setMissedCallsPerWeek] = useState<number>(25);
  const [deadPatientsCount, setDeadPatientsCount] = useState<number>(800);
  const [avgTreatmentValue, setAvgTreatmentValue] = useState<number>(450);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Floating "Ask AI" Widget State
  const [askAiOpen, setAskAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    {
      role: "ai",
      text: "Hello! I am Zyntax AI's Dental Revenue Assistant. Ask me anything about Dentrix/Open Dental/Practo sync, booking deposits, or our 7-day free pilot.",
    },
  ]);

  // Contact / Pilot & Legal Modals State
  const [pilotModalOpen, setPilotModalOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(null);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    phone: "",
    niche: "Dental Clinic / Chain",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success?: boolean; text?: string } | null>(null);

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

  // Trigger Live AI Demo Call
  const handleTriggerDemoCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoPhone || !consentChecked) return;
    setCallStatus("calling");
    setCallError(null);

    try {
      const formattedPhone = demoPhone.trim().startsWith("+")
        ? demoPhone.trim()
        : `+91${demoPhone.trim()}`;

      const res = await fetch("/api/demo-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: formattedPhone,
          scenario: selectedDemo,
          style: voiceStyle,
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

  // Unified Payment / Billing Checkout Handler
  const handlePlanCheckout = (planName: string, amountUsd: number) => {
    window.location.href = `/billing?plan=${encodeURIComponent(planName)}&amount=${amountUsd}`;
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
          text: data.message || "Request received! Our engineering team will reach out shortly.",
        });
        setFormState({
          name: "",
          email: "",
          phone: "",
          niche: "Dental Clinic / Chain",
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

  // Pure USD ROI Calculations
  const monthlyInboundBookings = Math.round(missedCallsPerWeek * 4 * 0.4);
  const monthlyRecallBookings = Math.round(deadPatientsCount * 0.04);
  const totalConfirmedChairs = monthlyInboundBookings + monthlyRecallBookings;
  const totalRecoveredRevenue = totalConfirmedChairs * avgTreatmentValue;

  const faqs = [
    {
      q: "Why don't you charge per-minute billing like standard voice bots?",
      a: "Clinics care about filled chairs, not call duration. Our plans are built around confirmed appointments and revenue outcomes—so you never worry about per-minute meter charges.",
    },
    {
      q: "How does the SMS & WhatsApp In-Call Deposit flow reduce no-shows?",
      a: "While speaking with the patient, Zyntax AI sends an instant SMS/WhatsApp message containing your clinic location pin and a Stripe/Razorpay refundable deposit link. Once paid, the chair locks automatically.",
    },
    {
      q: "Which dental software and CRMs does Zyntax AI integrate with?",
      a: "We offer native two-way sync with Dentrix, Open Dental, Tab32, Practo, and Google Calendar, plus instant webhook triggers from Meta/Instagram Lead Ads.",
    },
    {
      q: "How does the Self-Learning Memory improve over time?",
      a: "Every week, your console highlights the top 5 patient questions the AI escalated (such as specific insurance policies or implant pricing), allowing you to train the model in one click.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black relative overflow-x-hidden">
      {/* Subtle Futuristic Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[130px]" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-cyan-500/5 rounded-full blur-[120px]" />
      </div>

      {/* Sticky Futuristic Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#05080c]/85 border-b border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Left: Interactive Zyntax AI Brand Trigger (Opens Three-Dot Style Navigation Menu on Click) */}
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
              {/* Subtle animated indicator dots that appear on hover/open */}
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
                  <span>v2.0</span>
                </div>

                <a
                  href="#integrations"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>EHR &amp; Channel Integrations</span>
                </a>

                <a
                  href="#roi"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Chair Revenue Calculator</span>
                </a>

                <a
                  href="#pricing"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Outcome Plans ($349 / $599)</span>
                </a>

                <Link
                  href="/billing"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Billing &amp; Pilot Portal</span>
                </Link>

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
              <span>Enterprise v2.0</span>
            </span>
          </div>

          {/* Right: Smart Auth Action (No Sign Up option once logged in) */}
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
                    href="/login?mode=signup"
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm transition shadow-lg shadow-emerald-500/20"
                  >
                    Get Started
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
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Autonomous Dental Revenue Closer • HIPAA &amp; Dentrix Ready</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.08]">
              Turn Every Missed Call &amp; Recall Into{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Prepaid Clinic Chairs.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Built exclusively for dental clinics &amp; multi-chair chains. Zyntax AI answers
              missed calls in 0.8s, syncs two-way with Dentrix, Open Dental &amp; Practo, sends
              instant map pins, and collects refundable deposits on the call.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-[#0b1118]/90 border border-slate-800/90 hover:border-emerald-500/30 rounded-2xl p-4 transition">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm mb-1.5">
                  <Stethoscope className="w-4 h-4" />
                  <span>24/7 Pain Triage &amp; EHR Sync</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Urgent toothache routing to staff, live chair booking in Dentrix/Practo &amp;
                  6-month hygiene recalls.
                </p>
              </div>

              <div className="bg-[#0b1118]/90 border border-slate-800/90 hover:border-emerald-500/30 rounded-2xl p-4 transition">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm mb-1.5">
                  <CreditCard className="w-4 h-4" />
                  <span>SMS/WhatsApp + In-Call Deposits</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Sends Stripe/Razorpay token links &amp; Google Maps pin right on the call to
                  reduce no-shows.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => handlePlanCheckout("Multi-Chair Revenue Engine", 599)}
                className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition flex items-center space-x-2 shadow-lg shadow-emerald-500/20"
              >
                <span>Activate 7-Day Free Pilot Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href={isLoggedIn ? "/dashboard" : "/login"}
                className="px-6 py-3.5 rounded-xl bg-[#0b1118] border border-slate-800 hover:border-emerald-500/40 text-white font-semibold text-sm transition"
              >
                {isLoggedIn ? "Go to Closer Console" : "Sign In to Console"}
              </Link>
            </div>

            <p className="text-xs text-slate-500">
              <strong className="text-slate-300">Pilot terms:</strong> No card required today.
              Connect your clinic number in 5 minutes—zero automatic charge after 7 days.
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
                    Listen to a real dental closer flow or trigger a live call right now
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-emerald-400" />
                </div>
              </div>

              {/* Sample Call Preview Box */}
              <div className="bg-[#070b10] border border-slate-800/80 rounded-2xl p-4 mb-5">
                <div className="text-xs font-semibold text-slate-300 mb-3 flex items-center justify-between">
                  <span>Sample Call Preview (No Phone Needed)</span>
                  {playingSample && (
                    <span className="text-emerald-400 animate-pulse text-[11px]">
                      Playing Transcript...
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
                    <span>Play Emergency Triage</span>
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
                    <span>Play 6-Month Recall Sample</span>
                  </button>
                </div>

                {playingSample && (
                  <div className="mt-3 p-3 rounded-xl bg-[#0d141c] border border-emerald-500/20 text-xs text-slate-300 space-y-1.5 font-mono">
                    {playingSample === "emergency" ? (
                      <>
                        <p className="text-emerald-400">
                          AI: &ldquo;Hi! Thanks for calling SmileCare Dental. How can I help you
                          today?&rdquo;
                        </p>
                        <p className="text-slate-400">
                          Patient: &ldquo;I have severe tooth pain—do you have an opening
                          today?&rdquo;
                        </p>
                        <p className="text-emerald-400">
                          AI: &ldquo;Dr. Miller has a 4:30 PM emergency slot open. I&apos;ve sent
                          a $50 refundable deposit link via SMS to lock your chair!&rdquo;
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-emerald-400">
                          AI: &ldquo;Hi Sarah, quick reminder from SmileCare Dental—you&apos;re due
                          for your 6-month hygiene checkup.&rdquo;
                        </p>
                        <p className="text-slate-400">
                          Patient: &ldquo;Can we do Thursday at 11 AM?&rdquo;
                        </p>
                        <p className="text-emerald-400">
                          AI: &ldquo;Locked in for Thursday at 11:00 AM in Dentrix. Calendar
                          invite and clinic directions are on your phone!&rdquo;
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
                    Emergency Chair Closer
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Pain triage, slot lock + $50 SMS deposit link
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
                    Dead-Patient Reactivation
                  </div>
                  <div className="text-[11px] text-slate-400">
                    6-month recall + Dentrix/Practo two-way sync
                  </div>
                </button>
              </div>

              {/* Voice Conversation Style Toggle */}
              <div className="bg-[#070b10] border border-slate-800 rounded-xl px-4 py-2.5 flex items-center justify-between mb-5">
                <span className="text-xs text-slate-400 font-medium">Voice Conversation Style:</span>
                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => setVoiceStyle("English")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      voiceStyle === "English"
                        ? "bg-emerald-500 text-black"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceStyle("Hinglish")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      voiceStyle === "Hinglish"
                        ? "bg-emerald-500 text-black"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Hinglish
                  </button>
                </div>
              </div>

              {/* Live Phone Call Trigger Form */}
              <form onSubmit={handleTriggerDemoCall} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    Your Phone Number (with country code)
                  </label>
                  <input
                    type="tel"
                    required
                    value={demoPhone}
                    onChange={(e) => setDemoPhone(e.target.value)}
                    placeholder="+1 415 555 0199 or +91 9876543210"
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
                    I consent to receive an automated demo call from Zyntax AI. All calls disclose
                    automated assistance and include a compliance notice.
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
                          selectedDemo === "emergency" ? "Dental Closer Demo" : "Patient Recall Demo"
                        }`}
                  </span>
                </button>

                {callStatus === "sent" && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold text-center">
                    ✓ Zyntax AI ({voiceStyle}) is calling {demoPhone} right now!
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

      {/* Integrations Section */}
      <section
        id="integrations"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            DEEP WORKFLOW INTEGRATION
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            Built Into Your Clinic&apos;s Daily Revenue Operations
          </h2>
          <p className="text-slate-400 mt-2 max-w-2xl mx-auto text-sm sm:text-base">
            One unified system across Voice, SMS &amp; WhatsApp Business API, Instagram Ads, and
            your Dental Practice Software.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-[#0b1118] border border-slate-800/80 rounded-2xl p-6 hover:border-emerald-500/40 transition">
            <Database className="w-6 h-6 text-emerald-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-2">Two-Way Dental EHR Sync</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Native sync with Dentrix, Open Dental, Tab32 &amp; Practo. Reads live chair slots and
              checks patient treatment history automatically.
            </p>
          </div>

          <div className="bg-[#0b1118] border border-slate-800/80 rounded-2xl p-6 hover:border-emerald-500/40 transition">
            <MessageSquare className="w-6 h-6 text-emerald-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-2">SMS &amp; WhatsApp Deposit Flow</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Instantly sends clinic Google Maps pin, pre-visit instructions, Stripe/Razorpay deposit
              link &amp; 1-tap reschedule buttons.
            </p>
          </div>

          <div className="bg-[#0b1118] border border-slate-800/80 rounded-2xl p-6 hover:border-emerald-500/40 transition">
            <BrainCircuit className="w-6 h-6 text-emerald-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-2">Self-Learning Memory</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Weekly analytics show the exact top 5 unanswered patient questions—train your
              assistant in one click from your console.
            </p>
          </div>

          <div className="bg-[#0b1118] border border-slate-800/80 rounded-2xl p-6 hover:border-emerald-500/40 transition">
            <RefreshCw className="w-6 h-6 text-emerald-400 mb-3" />
            <h3 className="text-base font-bold text-white mb-2">Omni-Channel Lead Capture</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Calls Meta/Instagram implant ad leads within 5 seconds of form fill and manages SMS,
              WhatsApp &amp; web inquiries together.
            </p>
          </div>
        </div>
      </section>

      {/* ROI Calculator Section (Pure USD $) */}
      <section id="roi" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-6 sm:p-10">
          <div className="mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Revenue Calculator
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Calculate Your Monthly Recovered Chair Revenue
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                  <span className="text-slate-300">Missed / After-Hours Calls Per Week</span>
                  <span className="text-emerald-400">{missedCallsPerWeek} calls</span>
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
                  <span className="text-slate-300">Dormant Patients Due for 6-Month Recall</span>
                  <span className="text-emerald-400">
                    {deadPatientsCount.toLocaleString("en-US")} patients
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={5000}
                  step={100}
                  value={deadPatientsCount}
                  onChange={(e) => setDeadPatientsCount(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                  <span className="text-slate-300">Avg. Patient Treatment Value</span>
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
                Projected Monthly Recovered Revenue
              </div>
              <div className="text-4xl sm:text-5xl font-extrabold text-emerald-400 my-3">
                ${totalRecoveredRevenue.toLocaleString("en-US")}
              </div>
              <p className="text-xs text-slate-400 mb-6">
                ~{totalConfirmedChairs} extra confirmed chairs/mo ({monthlyInboundBookings} from
                missed calls + {monthlyRecallBookings} from patient recalls).
              </p>
              <button
                onClick={() => handlePlanCheckout("Multi-Chair Revenue Engine", 599)}
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition"
              >
                Recover This Revenue With 7-Day Free Pilot
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Outcome-Based Pricing Section ($349 / $599 / $2,499 — Synced with /billing) */}
      <section
        id="pricing"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            OUTCOME PRICING • NO PER-MINUTE METERS
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            Pay for Confirmed Chairs, Not Talk-Time Minutes
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            All plans include a 7-day free pilot and direct Stripe / Razorpay checkout.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Plan 1: $349 */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Single Clinic Closer</h3>
              <p className="text-xs text-slate-400 mb-6">
                Ideal for solo dental practices &amp; boutique clinics.
              </p>
              <div className="text-4xl font-extrabold text-white mb-6">
                $349
                <span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Up to 150 Confirmed Patient Bookings /mo</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Smart Lead Closer (24/7 Voice + SMS/WhatsApp)</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Google Calendar &amp; Dentrix Basic Sync</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Single Clinic Closer", 349)}
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center text-sm transition flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Select Plan &amp; Start Pilot</span>
            </button>
          </div>

          {/* Plan 2: $599 */}
          <div className="bg-[#0b1118] border-2 border-emerald-500 rounded-3xl p-8 flex flex-col justify-between relative shadow-2xl shadow-emerald-500/15">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 bg-emerald-500 text-black text-xs font-extrabold rounded-full">
              MOST POPULAR
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Multi-Chair Revenue Engine</h3>
              <p className="text-xs text-slate-400 mb-6">
                Full deposit collection, recall automation &amp; EHR sync.
              </p>
              <div className="text-4xl font-extrabold text-white mb-6">
                $599
                <span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Up to 500 Confirmed Bookings + Recall Campaigns</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>In-Call Deposit Links (Stripe &amp; Razorpay)</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Two-Way Dentrix, Open Dental &amp; Practo Sync</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Self-Learning Weekly Question Trainer</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Multi-Chair Revenue Engine", 599)}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-center text-sm transition flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/20"
            >
              <CreditCard className="w-4 h-4" />
              <span>Launch Multi-Chair Pilot</span>
            </button>
          </div>

          {/* Plan 3: $2,499 */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Dental Chain &amp; Enterprise</h3>
              <p className="text-xs text-slate-400 mb-6">
                For 5–100+ branch dental chains &amp; hospital networks.
              </p>
              <div className="text-4xl font-extrabold text-white mb-6">
                $2,499
                <span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Unlimited Branch Routing &amp; Chair Bookings</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Omni-Channel System (Voice + SMS + WhatsApp + Web)</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>HIPAA BAA, SOC2 &amp; Custom EHR APIs</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Dental Chain & Enterprise", 2499)}
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center text-sm transition flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Proceed to Enterprise Checkout</span>
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        id="faq"
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/60"
      >
        <h2 className="text-3xl font-bold text-white text-center mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-[#0b1118] border border-slate-800 rounded-2xl overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between font-semibold text-white text-sm sm:text-base"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-emerald-400 transition-transform ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 text-sm text-slate-400 leading-relaxed">{faq.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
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
            <span className="text-slate-500">• Autonomous Dental Revenue Infrastructure</span>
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
              <span>HIPAA &amp; GDPR Ready</span>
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
                placeholder="Ask about Dentrix sync, deposits..."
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

      {/* Contact Modal */}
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

            <h3 className="text-xl font-bold text-white mb-1">Contact &amp; Custom Setup</h3>
            <p className="text-xs text-slate-400 mb-6">
              Reach out to our team for multi-branch onboarding or custom EHR integration.
            </p>

            <form onSubmit={handlePilotSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Doctor / Clinic Owner Name *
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
                    Clinic Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="dr@smilecare.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Direct Phone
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
                  Message / Clinic Setup *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="4-chair dental practice using Dentrix..."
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
                    Welcome to Zyntax AI. By accessing or using our Autonomous Voice &amp;
                    Messaging Revenue Infrastructure, you agree to comply with applicable telecom,
                    healthcare communication, and patient consent regulations.
                  </p>
                  <p>
                    <strong>Pilot &amp; Billing:</strong> 7-day pilots carry zero upfront charges.
                    Subscription billing begins only when you activate a paid plan on our Billing
                    portal.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Zyntax AI protects clinic and patient data with TLS 1.3 encryption in transit
                    and AES-256 encryption at rest.
                  </p>
                  <p>
                    For data deletion or HIPAA BAA requests, contact{" "}
                    <span className="text-emerald-400">zyntaxai@gmail.com</span>.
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

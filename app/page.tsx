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
  LayoutDashboard,
  Clock,
  BarChart3,
  Building2,
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export default function ZyntaxAILanding() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [authChecked, setAuthChecked] = useState<boolean>(false);

  const [brandMenuOpen, setBrandMenuOpen] = useState<boolean>(false);
  const brandMenuRef = useRef<HTMLDivElement>(null);

  // Bilingual English + Spanish Support
  const [languageMode, setLanguageMode] = useState<"English (US)" | "English + Español">(
    "English (US)"
  );
  const [selectedDemo, setSelectedDemo] = useState<
    "emergency" | "treatment" | "recall" | "realestate"
  >("emergency");
  const [playingSample, setPlayingSample] = useState<"emergency" | "recall" | null>(null);

  // Live Demo Call Trigger State
  const [demoPhone, setDemoPhone] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [callStatus, setCallStatus] = useState<"idle" | "calling" | "sent">("idle");
  const [callError, setCallError] = useState<string | null>(null);

  // Conservative Revenue Estimator State (28% default inbound booking rate)
  const [missedCallsPerWeek, setMissedCallsPerWeek] = useState<number>(25);
  const [inactivePatientsCount, setInactivePatientsCount] = useState<number>(800);
  const [avgTreatmentValue, setAvgTreatmentValue] = useState<number>(450);

  // FAQ State
  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({
    0: true,
    1: true,
    2: true,
    3: true,
    4: true,
  });

  // Floating "Ask AI" Widget State
  const [askAiOpen, setAskAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    {
      role: "ai",
      text: "Hello! I am Zyntax AI's Front-Desk Assistant. Ask me about Dental or Real Estate workflows, custom booking deposits, or our 7-day free pilot.",
    },
  ]);

  // Direct Pilot Request & Legal Modals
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

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      setIsLoggedIn(!!(user && user.email_confirmed_at));
      setAuthChecked(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      setIsLoggedIn(!!(user && user.email_confirmed_at));
      setAuthChecked(true);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (brandMenuRef.current && !brandMenuRef.current.contains(e.target as Node)) {
        setBrandMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleStartFreePilot = () => {
    setSubmitResult(null);
    setPilotModalOpen(true);
  };

  const handlePlanCheckout = (planName: string, amountUsd: number) => {
    const billingTarget = `/billing?plan=${encodeURIComponent(planName)}&amount=${amountUsd}`;
    if (isLoggedIn) {
      window.location.assign(billingTarget);
    } else {
      window.location.assign(`/login?mode=signup&next=${encodeURIComponent(billingTarget)}`);
    }
  };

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
          style: languageMode,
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
          text:
            data.message ||
            "Pilot request received! Our team will email your setup details shortly.",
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

  // Conservative Revenue Estimator Math (28% inbound booking rate, 4% recall conversion)
  const monthlyMissedCalls = missedCallsPerWeek * 4;
  const estInboundBookings = Math.round(monthlyMissedCalls * 0.28);
  const estRecallBookings = Math.round(inactivePatientsCount * 0.04);
  const totalEstChairs = estInboundBookings + estRecallBookings;
  const estMonthlyRevenue = totalEstChairs * avgTreatmentValue;

  const dentalSuiteFeatures = [
    {
      tag: "01 • 24/7 Front Desk",
      title: "Bilingual AI Dental Receptionist",
      desc: "Answers incoming & after-hours calls in English or Spanish, shares clinic-approved insurance/pricing info, and routes complex requests to staff.",
      points: [
        "Instant pickup with automatic staff/voicemail failover",
        "Qualified intake & lead prioritization before handoff",
        "Consistent brand voice trained on your approved FAQs",
      ],
    },
    {
      tag: "02 • Treatment Recovery",
      title: "Unaccepted Treatment Plan Recovery",
      desc: "Follows up with patients who received crown, implant, or root canal estimates from your exported PMS report but haven't booked.",
      points: [
        "Imports pending treatment lists via CSV or PMS bridge",
        "Sends personalized SMS/voice follow-ups & stops on reply/STOP",
        "Alerts treatment coordinators when a patient is ready to book",
      ],
    },
    {
      tag: "03 • Urgent Triage",
      title: "Emergency Call Triage (No AI Diagnosis)",
      desc: "Recognizes urgent toothache or trauma requests, collects basic symptoms, and follows clinic-defined escalation rules without giving medical advice.",
      points: [
        "Flags severe pain or broken-tooth calls immediately",
        "Reserves morning urgent-care slots or transfers to on-call staff",
        "Texts clinic map directions and intake instructions",
      ],
    },
    {
      tag: "04 • Hygiene Recall",
      title: "Automated 6-Month Patient Recall",
      desc: "Re-engages overdue hygiene patients from your recall list and books routine cleanings straight onto your schedule.",
      points: [
        "Scheduled SMS & voice reminders within TCPA quiet hours",
        "Handles booking and rescheduling requests automatically",
        "Tracks confirmed recall appointments in your dashboard",
      ],
    },
    {
      tag: "05 • Schedule Sync",
      title: "Calendar & PMS Sync Workflow",
      desc: "Prevents double-bookings by checking live slot availability before confirming appointments.",
      points: [
        "Live two-way Google Calendar, Outlook & Cal.com sync",
        "Open Dental API & Dentrix/Eaglesoft bridge onboarding",
        "Automated SMS confirmations and reminder notifications",
      ],
    },
    {
      tag: "06 • Custom Deposits",
      title: "High-Value Case & Deposit Control",
      desc: "Prioritizes high-intent consults and lets each doctor set their own optional advance deposit ($0, $25, $50, or custom).",
      points: [
        "Categorizes Implants, Invisalign, Orthodontics & Cosmetic consults",
        "Customizable SMS Stripe deposit amount inside Settings",
        "Keep urgent toothache visits deposit-free",
      ],
    },
    {
      tag: "07 • Chair Protection",
      title: "No-Show Recovery & Rescheduling",
      desc: "Identifies missed appointments and sends timely follow-up options to fill cancelled or empty chair time.",
      points: [
        "Automated outreach for missed appointments",
        "Self-serve SMS rescheduling links",
        "Updates appointment status & tracks recovered visits",
      ],
    },
    {
      tag: "08 • Reputation",
      title: "Post-Visit Google Review Requests",
      desc: "Helps your practice collect authentic patient reviews after completed visits.",
      points: [
        "Sends automated review invitations post-appointment",
        "Shares your clinic's direct Google Business review link",
        "Tracks review invitations sent per provider/location",
      ],
    },
    {
      tag: "09 • Revenue Visibility",
      title: "Dental Revenue & Call Analytics",
      desc: "Tracks every call from initial inquiry to booked chair while separating estimated pipeline from verified collected deposits.",
      points: [
        "Total calls, missed calls recovered & booked appointments",
        "Call transcripts, summaries & retention controls",
        "Clear split between estimated value and verified payments",
      ],
    },
  ];

  const realtorSuiteFeatures = [
    {
      tag: "01 • Speed-to-Lead",
      title: "60-Second Inquiry Response",
      desc: "Instantly calls back or texts website, Zillow, Realtor.com, and Meta property leads before they move to another agent.",
    },
    {
      tag: "02 • Qualification",
      title: "Hot, Warm & Cold Buyer Scoring",
      desc: "Captures budget, location, property type, and timeline, then alerts agents immediately for visit-ready Hot buyers.",
    },
    {
      tag: "03 • Site Visits",
      title: "Automated Showing Booking",
      desc: "Checks agent calendar slots, books property tours, and sends reminders plus customizable booking deposits if enabled.",
    },
    {
      tag: "04 • Property Info",
      title: "Approved Listing Knowledge",
      desc: "Answers buyer questions strictly from approved pricing, availability, floor plans, and location pins.",
    },
    {
      tag: "05 • Follow-Ups",
      title: "Intelligent Buyer Follow-Up",
      desc: "Nurtures warm inquiries automatically and stops immediately when a buyer replies or opts out.",
    },
    {
      tag: "06 • Team Routing",
      title: "Agent Routing & Analytics",
      desc: "Routes leads by location or budget and tracks inquiries, qualified buyers, and completed site visits.",
    },
  ];

  const faqs = [
    {
      q: "Can doctors and realtors customize their own advance booking deposit?",
      a: "Yes. Inside the Zyntax AI Command Center under Settings, every practice or agency can set their own optional advance deposit amount ($0, $25, $50, $100, or any custom amount) and choose which visit types require it.",
    },
    {
      q: "Who can access the Zyntax AI console?",
      a: "Access is restricted to verified Doctors and Realtors approved through our Admin Panel, protected by email verification, brute-force login lockout, and multi-tenant PostgreSQL Row Level Security.",
    },
    {
      q: "How do you handle HIPAA compliance and Business Associate Agreements (BAAs)?",
      a: "Before a clinic transmits Protected Health Information (PHI) beyond basic callback scheduling details, we execute a formal BAA and configure BAA-covered infrastructure across our voice, database, and AI sub-processors. You can review our full security posture on our Trust & Security page.",
    },
    {
      q: "How does Zyntax AI sync with Dentrix, Open Dental, or Real Estate CRMs?",
      a: "Live two-way sync with Google Calendar, Outlook, and Cal.com works out of the box today. We support Open Dental via API, Dentrix/Eaglesoft via guided bridge connectors, CSV imports for recall lists, and webhooks for Zillow/Realtor.com lead routing.",
    },
    {
      q: "What counts as a 'confirmed booking' toward my monthly plan cap?",
      a: "A confirmed booking is a scheduled appointment written to your calendar with an SMS confirmation sent. Spam calls, wrong numbers, general inquiries, and reschedules never count against your monthly cap.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black relative overflow-x-hidden">
      {/* Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[130px]" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-cyan-500/5 rounded-full blur-[120px]" />
      </div>

      {/* Sticky Header (Clean Brand — No Extra Badge Next to Zyntax AI) */}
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
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-400/80 border-b border-slate-800/80 mb-1">
                  Platform Modules
                </div>

                <a
                  href="#dental-features"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Dental AI Suite</span>
                </a>

                <a
                  href="#realtor-features"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-cyan-500/15 hover:text-cyan-300 transition"
                >
                  <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Real Estate AI Suite</span>
                </a>

                <Link
                  href="/trust"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Trust &amp; Security</span>
                </Link>

                <a
                  href="#roi"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Revenue Estimator</span>
                </a>

                <a
                  href="#pricing"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Plans &amp; Pricing ($349/mo)</span>
                </a>

                <Link
                  href="/real-estate"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-cyan-300 hover:bg-cyan-500/15 transition border-t border-slate-800/80 mt-1 pt-2.5"
                >
                  <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Real Estate Edition →</span>
                </Link>
              </div>
            )}
          </div>

          {/* Center Nav Links */}
          <nav className="hidden lg:flex items-center space-x-6 text-xs font-semibold text-slate-300">
            <a href="#dental-features" className="hover:text-emerald-400 transition">
              Dental Features
            </a>
            <a href="#realtor-features" className="hover:text-cyan-400 transition">
              Realtor Features
            </a>
            <a href="#pricing" className="hover:text-emerald-400 transition">
              Pricing
            </a>
            <Link href="/trust" className="hover:text-emerald-400 transition">
              Trust &amp; Security
            </Link>
            <Link
              href="/real-estate"
              className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 transition"
            >
              For Realtors →
            </Link>
          </nav>

          {/* Right: Auth / Console Action */}
          <div className="flex items-center space-x-3">
            {authChecked &&
              (isLoggedIn ? (
                <>
                  <Link
                    href="/billing"
                    className="hidden sm:inline-flex px-3.5 py-2 rounded-xl bg-[#0d141c] border border-slate-800 hover:border-emerald-500/40 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
                  >
                    Billing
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
                  <button
                    type="button"
                    onClick={handleStartFreePilot}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm transition shadow-lg shadow-emerald-500/20"
                  >
                    Start Free Pilot
                  </button>
                </>
              ))}
          </div>
        </div>
      </header>

      {/* Hero Section (TextFlow Clean Left + Voice Waveform & Live Phone Demo Right) */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0d141c] border border-emerald-500/30 text-xs font-medium text-emerald-400">
              <Clock className="w-3.5 h-3.5" />
              <span>24/7 AI Receptionist for Dental Practices &amp; Real Estate Teams</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.08]">
              Never miss a call.{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Keep your existing number.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Zyntax AI answers inbound calls in English and Spanish, qualifies patients and
              property buyers, books appointments straight onto your calendar, and follows up on
              pending estimates automatically.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleStartFreePilot}
                className="px-7 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition flex items-center space-x-2 shadow-lg shadow-emerald-500/20"
              >
                <span>Start 7-Day Free Pilot</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href="/real-estate"
                className="px-6 py-4 rounded-xl bg-[#0b1118] border border-cyan-500/35 hover:bg-cyan-500/10 text-cyan-300 font-semibold text-sm transition flex items-center space-x-2"
              >
                <Building2 className="w-4 h-4" />
                <span>Real Estate Edition</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-400">
              <span className="flex items-center space-x-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>No new hardware required</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Custom booking deposits ($0–$100+)</span>
              </span>
              <span className="flex items-center space-x-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Admin-approved workspace access</span>
              </span>
            </div>
          </div>

          {/* Right Column: Voice Waveform + Interactive Demo Call Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#0b1118]/95 backdrop-blur-xl border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.65)]">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-xl font-bold text-white">Test Zyntax AI on Your Phone</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Preview a transcript or trigger a live test call right now
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-emerald-400" />
                </div>
              </div>

              {/* Animated Voice Waveform Preview Bar */}
              <div className="bg-[#070b10] border border-slate-800/90 rounded-2xl p-4 mb-5 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Zyntax Voice Engine</div>
                    <div className="text-[11px] text-emerald-400 font-mono">
                      Target latency: &lt; 800ms
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1 h-7">
                  {[40, 85, 60, 100, 75, 95, 50, 80, 45].map((height, idx) => (
                    <span
                      key={idx}
                      style={{ height: `${height}%`, animationDelay: `${idx * 120}ms` }}
                      className="w-1 rounded-full bg-gradient-to-t from-emerald-500 to-cyan-400 animate-pulse"
                    />
                  ))}
                </div>
              </div>

              {/* Sample Transcript Buttons */}
              <div className="grid grid-cols-2 gap-2.5 mb-5">
                <button
                  type="button"
                  onClick={() =>
                    setPlayingSample(playingSample === "emergency" ? null : "emergency")
                  }
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition ${
                    playingSample === "emergency"
                      ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
                      : "bg-[#070b10] border-slate-800 text-slate-300"
                  }`}
                >
                  {playingSample === "emergency" ? (
                    <Square className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>Dental Sample</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPlayingSample(playingSample === "recall" ? null : "recall")}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center space-x-1.5 transition ${
                    playingSample === "recall"
                      ? "bg-cyan-500/15 border-cyan-500 text-cyan-300"
                      : "bg-[#070b10] border-slate-800 text-slate-300"
                  }`}
                >
                  {playingSample === "recall" ? (
                    <Square className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-cyan-400" />
                  )}
                  <span>Realtor Sample</span>
                </button>
              </div>

              {playingSample && (
                <div className="mb-5 p-3 rounded-xl bg-[#070b10] border border-emerald-500/20 text-xs text-slate-300 space-y-1.5 font-mono">
                  {playingSample === "emergency" ? (
                    <>
                      <p className="text-emerald-400">
                        AI: &ldquo;Hi! Thanks for calling Oakridge Dental. How can I help?&rdquo;
                      </p>
                      <p className="text-slate-400">
                        Patient: &ldquo;I broke a tooth—can I get an urgent slot today?&rdquo;
                      </p>
                      <p className="text-emerald-400">
                        AI: &ldquo;I&apos;ve reserved our 4:30 PM emergency slot and alerted our
                        coordinator. Directions sent via SMS.&rdquo;
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-cyan-300">
                        AI: &ldquo;Hi! Calling about your inquiry for the Oakridge 3BHK
                        Villa.&rdquo;
                      </p>
                      <p className="text-slate-400">
                        Buyer: &ldquo;Yes, is it available for a Saturday tour?&rdquo;
                      </p>
                      <p className="text-cyan-300">
                        AI: &ldquo;Yes! I&apos;ve booked Saturday 11:00 AM and texted you the
                        brochure and location pin.&rdquo;
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* Scenario Selector */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                {[
                  { id: "emergency", label: "Emergency" },
                  { id: "treatment", label: "Plan Recall" },
                  { id: "recall", label: "6-Mo Hygiene" },
                  { id: "realestate", label: "Real Estate" },
                ].map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedDemo(sc.id as any)}
                    className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition ${
                      selectedDemo === sc.id
                        ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
                        : "bg-[#070b10] border-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>

              {/* Language Toggle */}
              <div className="bg-[#070b10] border border-slate-800 rounded-xl px-4 py-2 flex items-center justify-between mb-4">
                <span className="text-xs text-slate-400">Language:</span>
                <div className="flex items-center space-x-1">
                  {(["English (US)", "English + Español"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setLanguageMode(mode)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        languageMode === mode
                          ? "bg-emerald-500 text-black"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Call Form */}
              <form onSubmit={handleTriggerDemoCall} className="space-y-3.5">
                <input
                  type="tel"
                  required
                  value={demoPhone}
                  onChange={(e) => setDemoPhone(e.target.value)}
                  placeholder="+1 415 555 0199"
                  className="w-full px-4 py-3 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
                />
                <label className="flex items-start space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 accent-emerald-500"
                  />
                  <span className="text-[11px] text-slate-400 leading-relaxed">
                    Under TCPA guidelines, I consent to receive an automated demo call and SMS
                    follow-up from Zyntax AI.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={callStatus === "calling"}
                  className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-black font-bold text-sm transition flex items-center justify-center space-x-2"
                >
                  <Phone className="w-4 h-4" />
                  <span>
                    {callStatus === "calling" ? "Dialing Your Phone..." : "Call My Phone Now"}
                  </span>
                </button>

                {callStatus === "sent" && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold text-center">
                    ✓ Zyntax AI ({languageMode}) is calling {demoPhone} now!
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

      {/* 8-Step Horizontal AI Pipeline */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              END-TO-END AUTOMATION FLOW
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Complete AI Pipeline — From Missed Call to Booked Appointment
            </h2>
          </div>
          <span className="text-xs text-slate-400">Dental &amp; Real Estate ready</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { step: "1. Capture", detail: "Calls, SMS & web forms" },
            { step: "2. Respond", detail: "Sub-800ms AI pickup" },
            { step: "3. Qualify", detail: "Pain or buyer intent" },
            { step: "4. Book", detail: "Live calendar slot lock" },
            { step: "5. Handoff", detail: "Warm staff escalation" },
            { step: "6. Follow-Up", detail: "Pending plan reminders" },
            { step: "7. Recover", detail: "Recalls & no-shows" },
            { step: "8. Report", detail: "Verified revenue logs", highlight: true },
          ].map((node) => (
            <div
              key={node.step}
              className={`rounded-2xl p-4 border transition flex flex-col justify-between ${
                node.highlight
                  ? "bg-emerald-500/15 border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.2)]"
                  : "bg-[#0b1118] border-slate-800/90 hover:border-emerald-500/40"
              }`}
            >
              <div className="text-xs font-extrabold text-emerald-400 mb-1.5">{node.step}</div>
              <div className="text-[11px] text-slate-300 leading-snug">{node.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Dental AI Suite (9 Unified Modules) */}
      <section
        id="dental-features"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            DENTAL AI SUITE
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            9 Purpose-Built Workflows for Dental Practices
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dentalSuiteFeatures.map((item) => (
            <div
              key={item.tag}
              className="bg-[#0b1118] border border-slate-800/90 hover:border-emerald-500/40 rounded-3xl p-6 sm:p-7 transition flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 mb-3">
                  {item.tag}
                </span>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">{item.desc}</p>
              </div>
              <ul className="space-y-2 pt-4 border-t border-slate-800/70 text-xs text-slate-300">
                {item.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Real Estate AI Suite (Equal Share Alongside Dental) */}
      <section
        id="realtor-features"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            REAL ESTATE AI SUITE
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            AI Lead Conversion Built for Realtors &amp; Brokerages
          </h2>
          <p className="text-slate-400 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            Respond to property inquiries in seconds, qualify serious buyers, and convert more
            calls into booked site visits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {realtorSuiteFeatures.map((item) => (
            <div
              key={item.tag}
              className="bg-[#0b1118] border border-slate-800/90 hover:border-cyan-500/40 rounded-3xl p-6 sm:p-7 transition"
            >
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 mb-3">
                {item.tag}
              </span>
              <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/real-estate"
            className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-sm transition"
          >
            <span>Explore Real Estate Edition</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Honest Integrations Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/60">
        <div className="mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            WORKFLOW INTEGRATIONS
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            Connect Zyntax AI With Your Existing Tools
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              name: "Google Calendar & Outlook",
              desc: "Real-time availability check and instant appointment booking.",
              status: "Live",
              live: true,
            },
            {
              name: "Twilio Voice & A2P SMS",
              desc: "Keep your existing number via call forwarding with instant SMS summaries.",
              status: "Live",
              live: true,
            },
            {
              name: "Stripe Booking Deposits",
              desc: "Customizable advance deposit links per visit type inside Settings.",
              status: "Live",
              live: true,
            },
            {
              name: "Open Dental",
              desc: "Direct schedule and patient recall list sync via Open Dental API.",
              status: "Private Beta",
              live: false,
            },
            {
              name: "Dentrix & Eaglesoft",
              desc: "Guided PMS bridge onboarding + CSV import for pending treatment plans.",
              status: "Private Beta",
              live: false,
            },
            {
              name: "Webhooks & Zapier / Make",
              desc: "Connect website lead forms, Zillow, and Meta ad campaigns.",
              status: "Live",
              live: true,
            },
          ].map((tool) => (
            <div
              key={tool.name}
              className="bg-[#0b1118] border border-slate-800/90 hover:border-emerald-500/35 rounded-2xl p-5 transition"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-white">{tool.name}</h3>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    tool.live
                      ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                      : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  }`}
                >
                  ● {tool.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{tool.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Conservative Revenue Estimator */}
      <section id="roi" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-6 sm:p-10">
          <div className="mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Revenue Estimator
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Estimate Your Monthly Recovered Revenue
            </h2>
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
                  <span className="text-slate-300">Inactive Leads / Recall Contacts</span>
                  <span className="text-emerald-400">
                    {inactivePatientsCount.toLocaleString("en-US")}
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
                  <span className="text-slate-300">Avg. Booking / Visit Value</span>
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
                Est. <strong>{totalEstChairs} additional bookings/mo</strong> ({estInboundBookings}{" "}
                from missed calls + {estRecallBookings} from recalls)
              </p>
              <div className="p-2.5 rounded-xl bg-[#0b1118] border border-slate-800/80 text-[11px] text-slate-400 mb-5">
                <strong>Model assumptions:</strong> ~28% booking rate on missed calls (
                {monthlyMissedCalls}/mo) and ~4% conversion on recall outreach. Actual results vary
                by call volume and specialty.
              </div>
              <button
                type="button"
                onClick={handleStartFreePilot}
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition"
              >
                Request 7-Day Free Pilot
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section
        id="pricing"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            TRANSPARENT MONTHLY PLANS
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            Predictable Monthly Tiers Based on Confirmed Bookings
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Solo Practice / Agent</h3>
              <div className="text-4xl font-extrabold text-white my-5">
                $349<span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Up to 150 confirmed bookings/mo ($2.50/booking after cap)</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>24/7 Bilingual AI Receptionist + Emergency Triage</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Patient Recall, Treatment Follow-Ups &amp; Custom Deposits</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Solo Practice", 349)}
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Select Solo Plan</span>
            </button>
          </div>

          <div className="bg-[#0b1118] border-2 border-emerald-500 rounded-3xl p-8 flex flex-col justify-between relative shadow-2xl shadow-emerald-500/15">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 bg-emerald-500 text-black text-xs font-extrabold rounded-full">
              MOST POPULAR
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Growth Clinic / Team</h3>
              <div className="text-4xl font-extrabold text-white my-5">
                $599<span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Up to 500 confirmed bookings/mo ($2.50/booking after cap)</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Custom Deposit Links per Visit Type + No-Show Recovery</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Priority Open Dental / Dentrix Bridge &amp; CRM Webhooks</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Multi-Chair Growth", 599)}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Select Growth Plan</span>
            </button>
          </div>

          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">DSO / Brokerage</h3>
              <div className="text-4xl font-extrabold text-white my-5">
                $2,499<span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Up to 2,500 confirmed bookings/mo across 10 locations</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Multi-Location Call Routing &amp; Consolidated Analytics</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Executed BAA &amp; Dedicated Integration Engineering</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Dental Group / DSO", 2499)}
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Select Enterprise Plan</span>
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
          {faqs.map((faq, idx) => {
            const isOpen = !!openFaqs[idx];
            return (
              <div
                key={idx}
                className="bg-[#0b1118] border border-slate-800 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqs((prev) => ({ ...prev, [idx]: !prev[idx] }))}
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

      {/* Footer (Equal Dental & Real Estate Representation) */}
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
            <span className="text-slate-500">
              • AI Front-Desk Automation for Dental Practices &amp; Real Estate Teams
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 font-medium">
            <Link href="/real-estate" className="hover:text-cyan-400 transition">
              Real Estate Edition
            </Link>
            <Link href="/trust" className="hover:text-emerald-400 transition">
              Trust &amp; Security
            </Link>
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
                placeholder="Ask about Dental, Realtor, pricing..."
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

      {/* Direct 7-Day Free Pilot Modal */}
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

            <h3 className="text-xl font-bold text-white mb-1">Start Your 7-Day Free Pilot</h3>
            <p className="text-xs text-slate-400 mb-6">
              Share your clinic or real estate team details—we will configure your AI line and
              reply via email.
            </p>

            <form onSubmit={handlePilotSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Dr. Sarah Miller / Alex Vance"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Phone Number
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
                  Business Type
                </label>
                <select
                  value={formState.niche}
                  onChange={(e) => setFormState({ ...formState, niche: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="US Dental Practice">Dental Practice</option>
                  <option value="Real Estate Agency / Realtor">Real Estate Agency / Realtor</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Setup &amp; Goals *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="Share your calendar/PMS/CRM setup and what you want to automate..."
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
                {submitting ? "Sending Request..." : "Send Pilot Request"}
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
                    Welcome to Zyntax AI. By using our AI Voice &amp; SMS Receptionist platform,
                    you agree to comply with applicable US telecommunications (TCPA / A2P 10DLC) and
                    consent laws.
                  </p>
                  <p>
                    <strong>Pilot &amp; Billing:</strong> 7-day pilots carry zero upfront charges.
                    Monthly tier billing begins only when you explicitly activate a paid plan.
                    Confirmed bookings exceeding your monthly plan cap are billed at $2.50 per
                    confirmed booking.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Zyntax AI protects practice and client data with TLS 1.3 encryption in transit
                    and AES-256 encryption at rest. We execute Business Associate Agreements (BAAs)
                    prior to processing Protected Health Information (PHI).
                  </p>
                  <p>
                    For compliance or BAA inquiries, contact{" "}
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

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
  Sparkles,
  LayoutDashboard,
  Clock,
  BarChart3,
  Globe,
  PhoneCall,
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
  const [selectedDemo, setSelectedDemo] = useState<"emergency" | "treatment" | "recall">(
    "emergency"
  );
  const [playingSample, setPlayingSample] = useState<"emergency" | "recall" | null>(null);

  // Live Demo Call Trigger State
  const [demoPhone, setDemoPhone] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [callStatus, setCallStatus] = useState<"idle" | "calling" | "sent">("idle");
  const [callError, setCallError] = useState<string | null>(null);

  // Conservative Revenue Estimator State (28% default booking rate)
  const [missedCallsPerWeek, setMissedCallsPerWeek] = useState<number>(25);
  const [inactivePatientsCount, setInactivePatientsCount] = useState<number>(800);
  const [avgTreatmentValue, setAvgTreatmentValue] = useState<number>(450);

  // FAQ State (All expanded by default)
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
      text: "Hello! I am Zyntax AI's Dental Practice Assistant. Ask me about HIPAA/BAA readiness, Open Dental/Dentrix workflows, or our 7-day pilot.",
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

  // Unified 9-Module Dental Suite (Zero repetition)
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
      tag: "06 • High-Value Routing",
      title: "High-Value Case Prioritization",
      desc: "Tags and prioritizes high-intent inquiries so your team focuses on top-production procedures first.",
      points: [
        "Categorizes Implants, Invisalign, Orthodontics & Cosmetic consults",
        "Separates new-patient consults from routine hygiene calls",
        "Optional Stripe deposit links configurable per visit type",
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

  const faqs = [
    {
      q: "How do you handle HIPAA compliance and Business Associate Agreements (BAAs)?",
      a: "Before a clinic transmits Protected Health Information (PHI) beyond basic callback scheduling details, we execute a formal BAA and configure BAA-covered infrastructure across our voice, database, and AI sub-processors. You can review our full security posture on our Trust & Security page.",
    },
    {
      q: "How does Zyntax AI sync with Dentrix, Open Dental, or Eaglesoft without double-booking?",
      a: "Live two-way sync with Google Calendar, Outlook, and Cal.com works out of the box today. For dental PMS platforms, we support Open Dental via API and Dentrix/Eaglesoft via approved bridge connectors during onboarding, plus CSV import for recall and unaccepted treatment lists.",
    },
    {
      q: "What counts as a 'confirmed booking' toward my monthly plan cap?",
      a: "A confirmed booking is a scheduled patient appointment written to your calendar with an SMS confirmation sent. Spam calls, wrong numbers, general price inquiries, and reschedules never count against your monthly cap. Additional confirmed bookings above your tier cap are billed at $2.50 each.",
    },
    {
      q: "Are booking deposits required for urgent toothache calls?",
      a: "No—deposits are 100% optional and configurable per visit type. Practices typically keep urgent pain visits deposit-free so patients book immediately, and enable optional $25–$50 Stripe deposit links only for cosmetic or implant consults.",
    },
    {
      q: "How are outbound recall and follow-up texts kept compliant with US SMS rules?",
      a: "We register clinic numbers under US A2P 10DLC guidelines, log consent, enforce local quiet hours, and immediately halt messaging whenever a recipient replies or texts STOP.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black relative overflow-x-hidden">
      {/* Ambient Glow */}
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
                  <span>Dental Platform</span>
                  <span>US</span>
                </div>

                <a
                  href="#dental-features"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
                  <span>9-Module Dental Suite</span>
                </a>

                <Link
                  href="/trust"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>HIPAA, BAA &amp; PMS Trust Center</span>
                </Link>

                <a
                  href="#roi"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Practice Revenue Estimator</span>
                </a>

                <a
                  href="#pricing"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Plans &amp; Pricing ($349/mo)</span>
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

            <Link
              href="/trust"
              className="hidden md:inline-flex items-center space-x-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-semibold hover:bg-emerald-500/20 transition"
            >
              <ShieldCheck className="w-3 h-3" />
              <span>HIPAA / BAA Ready • US Dental</span>
            </Link>
          </div>

          {/* Center Nav Links */}
          <nav className="hidden lg:flex items-center space-x-6 text-xs font-semibold text-slate-300">
            <a href="#dental-features" className="hover:text-emerald-400 transition">
              Dental Features
            </a>
            <a href="#comparison" className="hover:text-emerald-400 transition">
              Why Zyntax
            </a>
            <a href="#pricing" className="hover:text-emerald-400 transition">
              Pricing
            </a>
            <Link href="/trust" className="hover:text-emerald-400 transition">
              HIPAA &amp; PMS Sync
            </Link>
            <a href="#faq" className="hover:text-emerald-400 transition">
              FAQ
            </a>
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

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0d141c] border border-emerald-500/30 text-xs font-medium text-emerald-400 shadow-sm">
              <Clock className="w-3.5 h-3.5" />
              <span>Sub-800ms Bilingual AI Receptionist • BAA-Eligible Workflows</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.08]">
              Turn Missed Dental Calls &amp; Pending Plans Into{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Booked Clinic Chairs.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Built exclusively for US dental practices. Zyntax AI answers calls 24/7 in English
              and Spanish, books open slots into your schedule, follows up on unaccepted treatment
              plans, and reactivates overdue hygiene patients.
            </p>

            {/* Sample Multi-Channel Automation Preview Card */}
            <div className="bg-[#0b1118]/95 border border-slate-800/90 rounded-2xl p-4 sm:p-5 shadow-xl">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
                <div className="flex items-center space-x-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <div>
                    <div className="text-xs font-bold text-white">Front-Desk Automation Flow</div>
                    <div className="text-[11px] text-emerald-400">
                      Sample workflow across voice, SMS &amp; schedule sync
                    </div>
                  </div>
                </div>
                <Link
                  href="/trust"
                  className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition"
                >
                  HIPAA / PMS Info
                </Link>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070b10] border border-slate-800/70">
                  <div className="flex items-center space-x-2.5">
                    <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="font-semibold text-white">Inbound Triage</span>
                      <span className="text-slate-400 ml-2">Slot verified &amp; booked: Thu 10:00 AM</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500">Sub-800ms</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070b10] border border-slate-800/70">
                  <div className="flex items-center space-x-2.5">
                    <MessageSquare className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div>
                      <span className="font-semibold text-white">A2P 10DLC SMS</span>
                      <span className="text-slate-400 ml-2">
                        Confirmation, clinic directions &amp; optional deposit link
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500">TCPA</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070b10] border border-slate-800/70">
                  <div className="flex items-center space-x-2.5">
                    <Globe className="w-4 h-4 text-purple-400 shrink-0" />
                    <div>
                      <span className="font-semibold text-white">Treatment Plan Recovery</span>
                      <span className="text-slate-400 ml-2">
                        Pending crown estimate consult scheduled
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold">Synced</span>
                </div>
              </div>
            </div>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={handleStartFreePilot}
                className="px-7 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition flex items-center space-x-2 shadow-lg shadow-emerald-500/20"
              >
                <span>Start 7-Day Free Pilot</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                href="/trust"
                className="px-6 py-4 rounded-xl bg-[#0b1118] border border-slate-800 hover:border-emerald-500/40 text-slate-200 font-semibold text-sm transition flex items-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Review HIPAA &amp; PMS Sync</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Interactive Sample & Live Phone Call Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#0b1118]/95 backdrop-blur-xl border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.65)]">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Test Zyntax AI on Your Phone
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Preview a sample transcript or trigger a live test call right now
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-emerald-400" />
                </div>
              </div>

              {/* Sample Call Preview Box */}
              <div className="bg-[#070b10] border border-slate-800/80 rounded-2xl p-4 mb-5">
                <div className="text-xs font-semibold text-slate-300 mb-3 flex items-center justify-between">
                  <span>Sample Call Transcript Preview</span>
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
                    <span>Emergency Call Triage</span>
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
                    <span>Treatment Plan Recovery</span>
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
                          Patient: &ldquo;I broke a tooth and have severe pain—can I see Dr.
                          Miller today?&rdquo;
                        </p>
                        <p className="text-emerald-400">
                          AI: &ldquo;I&apos;ve flagged this as an urgent request and reserved our
                          4:30 PM emergency slot with no deposit required. I&apos;m alerting our
                          on-call coordinator and texting directions now.&rdquo;
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-emerald-400">
                          AI: &ldquo;Hi Sarah, following up from Oakridge Dental regarding your
                          implant consultation estimate with Dr. Miller.&rdquo;
                        </p>
                        <p className="text-slate-400">
                          Patient: &ldquo;I wanted to ask about monthly payment plans first.&rdquo;
                        </p>
                        <p className="text-emerald-400">
                          AI: &ldquo;We offer flexible monthly financing options. Would you like me
                          to reserve Thursday at 11:00 AM to review your plan with Dr. Miller?&rdquo;
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Demo Scenario Selector Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
                <button
                  type="button"
                  onClick={() => setSelectedDemo("emergency")}
                  className={`p-3 rounded-2xl border text-left transition ${
                    selectedDemo === "emergency"
                      ? "bg-emerald-500/10 border-emerald-500"
                      : "bg-[#070b10] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="text-xs font-bold text-emerald-400 mb-0.5">Emergency Triage</div>
                  <div className="text-[10px] text-slate-400">Urgent slot &amp; staff alert</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDemo("treatment")}
                  className={`p-3 rounded-2xl border text-left transition ${
                    selectedDemo === "treatment"
                      ? "bg-emerald-500/10 border-emerald-500"
                      : "bg-[#070b10] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="text-xs font-bold text-emerald-400 mb-0.5">Plan Recovery</div>
                  <div className="text-[10px] text-slate-400">Pending estimate follow-up</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDemo("recall")}
                  className={`p-3 rounded-2xl border text-left transition ${
                    selectedDemo === "recall"
                      ? "bg-emerald-500/10 border-emerald-500"
                      : "bg-[#070b10] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="text-xs font-bold text-emerald-400 mb-0.5">Patient Recall</div>
                  <div className="text-[10px] text-slate-400">6-month hygiene booking</div>
                </button>
              </div>

              {/* Bilingual Language Toggle */}
              <div className="bg-[#070b10] border border-slate-800 rounded-xl px-4 py-2.5 flex items-center justify-between mb-5">
                <span className="text-xs text-slate-400 font-medium">Receptionist Language:</span>
                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => setLanguageMode("English (US)")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      languageMode === "English (US)"
                        ? "bg-emerald-500 text-black"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    English (US)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguageMode("English + Español")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      languageMode === "English + Español"
                        ? "bg-emerald-500 text-black"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    English + Español
                  </button>
                </div>
              </div>

              {/* Live Phone Call Trigger Form */}
              <form onSubmit={handleTriggerDemoCall} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">
                    Phone Number (with country code)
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

      {/* Unified 9-Module Dental Suite (Zero Overlap) */}
      <section
        id="dental-features"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            COMPLETE DENTAL FRONT-DESK SUITE
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            9 Purpose-Built Workflows for Dental Practices
          </h2>
          <p className="text-slate-400 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            From 24/7 bilingual call answering and urgent triage to unaccepted treatment plan
            recovery and 6-month hygiene recalls.
          </p>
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

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={handleStartFreePilot}
            className="inline-flex items-center space-x-2 px-8 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition shadow-lg shadow-emerald-500/20"
          >
            <span>Automate Your Dental Front Desk</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Factual Comparison Table (No unsourced dollar claims) */}
      <section
        id="comparison"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-12">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            PRACTICE-FRIENDLY OPERATIONS
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            How Zyntax AI Compares to Traditional Answering &amp; Legacy Suites
          </h2>
        </div>

        <div className="bg-[#0b1118] border border-slate-800/90 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#070b10]">
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Capability
                  </th>
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/5">
                    Zyntax AI
                  </th>
                  <th className="py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Traditional Answering &amp; Legacy Tools
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs sm:text-sm">
                <tr>
                  <td className="py-4 px-6 font-semibold text-white">No-Show &amp; Deposit Control</td>
                  <td className="py-4 px-6 text-emerald-300 bg-emerald-500/5 font-medium">
                    Optional Stripe deposit links per visit type + automated no-show recovery
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Books slots without visit-type deposit rules or automated no-show outreach
                  </td>
                </tr>

                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Contract Flexibility</td>
                  <td className="py-4 px-6 text-emerald-300 bg-emerald-500/5 font-medium">
                    Month-to-month plans ($349/mo), 7-day pilot, zero spam or per-minute billing
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Typically require multi-year contracts and custom enterprise quotes
                  </td>
                </tr>

                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Bilingual Coverage</td>
                  <td className="py-4 px-6 text-emerald-300 bg-emerald-500/5 font-medium">
                    English &amp; Spanish patient support included across all tiers
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Often limited by front-desk staffing or extra call-center add-ons
                  </td>
                </tr>

                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Treatment Plan Recovery</td>
                  <td className="py-4 px-6 text-emerald-300 bg-emerald-500/5 font-medium">
                    Automated follow-ups on pending crown, implant &amp; Invisalign estimates
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Relies on manual front-desk callback lists during busy clinic hours
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Conservative Revenue Estimator (28% Default Inbound Booking Rate) */}
      <section id="roi" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-6 sm:p-10">
          <div className="mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Practice Revenue Estimator
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Estimate Your Monthly Recovered Chair Revenue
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
                  <span className="text-slate-300">Inactive Patients Due for Recall</span>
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
                <strong>Conservative assumptions:</strong> ~28% booking conversion on missed
                inbound calls ({monthlyMissedCalls}/mo) and ~4% conversion on inactive recall
                outreach. Actual results vary by practice specialty and call volume.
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

      {/* Predictable Monthly Tiered Pricing (Solo includes Recall & Treatment Recovery) */}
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
            Every tier includes bilingual call handling, recall automation, and treatment plan
            follow-ups. Spam calls and general inquiries never count toward your booking cap.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Plan 1: $349 */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Solo Practice</h3>
              <p className="text-xs text-slate-400 mb-6">
                Complete front-desk recovery for single-doctor dental offices.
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
                  <span>24/7 Bilingual AI Receptionist + Emergency Call Triage</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Automated Patient Recall &amp; Unaccepted Treatment Follow-Ups</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Calendar / PMS Sync Onboarding + Post-Visit Google Reviews</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Solo Practice", 349)}
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center text-sm transition flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Select Solo Practice</span>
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
                Higher booking volume, optional Stripe deposits &amp; multi-provider routing.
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
                  <span>Optional Stripe Booking Deposits (Per Visit Type) + No-Show Recovery</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>High-Value Case Prioritization (Implants / Invisalign / Ortho)</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Priority Open Dental API &amp; Dentrix/Eaglesoft Bridge Setup</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Multi-Chair Growth", 599)}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-center text-sm transition flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/20"
            >
              <CreditCard className="w-4 h-4" />
              <span>Select Multi-Chair Growth</span>
            </button>
          </div>

          {/* Plan 3: $2,499 */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-slate-700 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-1">Dental Group / DSO</h3>
              <p className="text-xs text-slate-400 mb-6">
                For multi-location dental groups needing centralized routing &amp; BAA.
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
                  <span>Multi-Location Call Routing &amp; Consolidated Revenue Dashboard</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Executed BAA, Custom Webhooks &amp; Dedicated PMS Integration Support</span>
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => handlePlanCheckout("Dental Group / DSO", 2499)}
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center text-sm transition flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Select Dental Group / DSO</span>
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

      {/* Footer (100% Dental Specialized — No Cross-Niche Links) */}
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
            <Link href="/trust" className="hover:text-emerald-400 transition">
              HIPAA &amp; Security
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
              <span>BAA-Eligible &amp; Encrypted</span>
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
                placeholder="Ask about HIPAA BAA, Open Dental..."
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
              Share your practice details and PMS/calendar setup—we will configure your dental AI
              line and reply via email.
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
                  PMS / Calendar Setup &amp; Goals *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="3-chair dental practice using Open Dental / Dentrix, interested in after-hours calls & treatment plan follow-ups..."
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
                    patient consent laws.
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
                    Zyntax AI protects practice and patient data with TLS 1.3 encryption in transit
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

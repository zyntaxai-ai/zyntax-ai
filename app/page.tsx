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
  Sparkles,
  LayoutDashboard,
  Clock,
  Calendar,
  Users,
  Star,
  BarChart3,
  Globe,
  Building2,
  PhoneCall,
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

  // Voice Tone & Demo State
  const [voiceTone, setVoiceTone] = useState<"Warm & Empathetic" | "Crisp & Direct">(
    "Warm & Empathetic"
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

  // Revenue Estimator State
  const [missedCallsPerWeek, setMissedCallsPerWeek] = useState<number>(25);
  const [inactivePatientsCount, setInactivePatientsCount] = useState<number>(800);
  const [avgTreatmentValue, setAvgTreatmentValue] = useState<number>(450);

  // FAQ State (All open by default)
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
      text: "Hello! I am Zyntax AI's Dental Front-Desk Assistant. Ask me about unaccepted treatment plan recovery, calendar sync, or our 7-day pilot.",
    },
  ]);

  // Direct Pilot Message & Legal Modals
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

  // Verify Confirmed Supabase Session on Mount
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

  // Direct Pilot Modal Trigger (No unwanted redirects)
  const handleStartFreePilot = () => {
    setSubmitResult(null);
    setPilotModalOpen(true);
  };

  // Paid Tier Checkout (Requires verified account first)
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

  // Gemini "Ask AI" Handler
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

  // Direct Pilot Request Submission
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

  // Transparent Estimator Math
  const monthlyMissedCalls = missedCallsPerWeek * 4;
  const estInboundBookings = Math.round(monthlyMissedCalls * 0.4);
  const estRecallBookings = Math.round(inactivePatientsCount * 0.04);
  const totalEstChairs = estInboundBookings + estRecallBookings;
  const estMonthlyRevenue = totalEstChairs * avgTreatmentValue;

  const coreRevenueFeatures = [
    {
      num: "01",
      title: "AI Receptionist – 24/7",
      desc: "Answers incoming calls around the clock, understands caller intent naturally, and guides patients toward booking.",
    },
    {
      num: "02",
      title: "Instant Lead Response",
      desc: "Responds to new inquiries immediately, even after hours, triggering automated callback or SMS workflows.",
    },
    {
      num: "03",
      title: "Smart Lead Qualification",
      desc: "Collects patient details, identifies urgency or treatment interest, and prioritizes leads before staff step in.",
    },
    {
      num: "04",
      title: "Automated Appointment Booking",
      desc: "Checks live Google Calendar / Cal.com slots, books confirmed appointments, and dispatches automated reminders.",
    },
    {
      num: "05",
      title: "Intelligent Follow-Ups",
      desc: "Follows up automatically with unbooked inquiries and stops immediately when a patient replies or opts out.",
    },
    {
      num: "06",
      title: "Human Handoff",
      desc: "Escalates complex or urgent conversations to the right staff member with a clear summary and caller details.",
    },
    {
      num: "07",
      title: "Revenue Recovery Analytics",
      desc: "Tracks every opportunity from captured inquiry to confirmed chair booking and completed clinic visit.",
    },
    {
      num: "08",
      title: "Multi-Channel Lead Capture",
      desc: "Unifies phone calls, website forms, ad inquiries, and SMS messaging into one organized front-desk workflow.",
    },
  ];

  const dentalCompleteFeatures = [
    {
      tag: "Feature 1",
      title: "24/7 AI Dental Receptionist",
      desc: "Virtual front desk that answers patient calls, handles after-hours FAQs with clinic-approved info, and transfers complex cases.",
      points: [
        "Answers incoming & after-hours patient calls",
        "Shares clinic-approved insurance & pricing info",
        "Collects patient details & transfers complex requests",
      ],
    },
    {
      tag: "Feature 2",
      title: "Unaccepted Treatment Plan Recovery",
      desc: "Reconnects with patients who received a treatment estimate (crowns, implants, root canals) but haven't scheduled yet.",
      points: [
        "Sends personalized follow-up messages for pending estimates",
        "Answers approved general questions & schedules consults",
        "Alerts staff immediately when a patient is ready to book",
      ],
    },
    {
      tag: "Feature 3",
      title: "Emergency Call Triage",
      desc: "Identifies urgent toothache or trauma requests using clinic-defined escalation rules—without providing medical diagnoses.",
      points: [
        "Recognizes urgent dental requests & collects symptoms",
        "Follows clinic-approved escalation rules (no AI diagnosis)",
        "Immediately alerts or transfers to on-call staff",
      ],
    },
    {
      tag: "Feature 4",
      title: "Automated Patient Recall",
      desc: "Brings back inactive patients due for 6-month hygiene cleanings and routine checkups automatically.",
      points: [
        "Identifies patients due for routine hygiene recall",
        "Sends scheduled reminders & books open slots",
        "Stops follow-ups immediately on reply or opt-out",
      ],
    },
    {
      tag: "Feature 5",
      title: "Appointment & Calendar Sync",
      desc: "Real-time slot checking and booking synced directly to your practice calendar with automated patient reminders.",
      points: [
        "Two-way Google Calendar & Cal.com slot checking",
        "Handles booking confirmations & rescheduling requests",
        "Full staff calendar visibility & SMS reminders",
      ],
    },
    {
      tag: "Feature 6",
      title: "High-Value Treatment Prioritization",
      desc: "Categorizes and prioritizes high-intent inquiries so your treatment coordinator follows up fastest.",
      points: [
        "Tags Dental Implants, Orthodontics & Invisalign consults",
        "Separates cosmetic inquiries from general hygiene visits",
        "Routes high-value leads to priority staff queues",
      ],
    },
    {
      tag: "Feature 7",
      title: "No-Show Recovery",
      desc: "Re-engages patients who missed their scheduled chair time and helps fill cancelled slots fast.",
      points: [
        "Identifies missed appointments automatically",
        "Sends friendly SMS rescheduling options",
        "Updates booking status & tracks recovered chairs",
      ],
    },
    {
      tag: "Feature 8",
      title: "Google Review Requests",
      desc: "Builds your clinic's local reputation by sending post-visit review invitations after completed appointments.",
      points: [
        "Sends automated post-visit review invitations",
        "Shares your clinic's direct Google review link",
        "Tracks invitations sent & patient feedback",
      ],
    },
    {
      tag: "Feature 9",
      title: "Dental Revenue Dashboard",
      desc: "Complete visibility into how your AI receptionist contributes to recovered consultations and booked chairs.",
      points: [
        "Tracks total calls, new inquiries & booked appointments",
        "Monitors recovered treatment plans, recalls & no-shows",
        "Displays estimated and verified collected revenue",
      ],
    },
  ];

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
      a: "No—deposits are 100% optional and configurable per visit type. Most practices disable deposits for urgent toothache calls so patients book without friction, and enable optional $25–$50 Stripe deposit links only for cosmetic or implant consults.",
    },
    {
      q: "Does Zyntax AI provide medical diagnoses during emergency calls?",
      a: "No. During urgent or emergency calls, Zyntax AI strictly collects patient details, follows your clinic-defined escalation rules, and alerts or transfers the call to your designated staff member without offering medical advice.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black relative overflow-x-hidden">
      {/* Ambient Futuristic Glow */}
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
                  <span>Platform Navigation</span>
                  <span>Dental</span>
                </div>

                <a
                  href="#core-features"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>8 Revenue Recovery Features</span>
                </a>

                <a
                  href="#dental-features"
                  onClick={() => setBrandMenuOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-400 transition"
                >
                  <Stethoscope className="w-3.5 h-3.5 text-emerald-400" />
                  <span>9 Complete Dental AI Features</span>
                </a>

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
                  className="flex items-center space-x-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-emerald-500/15 hover:text-emerald-400 transition border-t border-slate-800/80 mt-1 pt-2.5"
                >
                  <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Real Estate AI Edition →</span>
                </Link>
              </div>
            )}

            <span className="hidden md:inline-flex items-center space-x-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>For US Dental Practices</span>
            </span>
          </div>

          {/* Center Nav Links */}
          <nav className="hidden lg:flex items-center space-x-6 text-xs font-semibold text-slate-300">
            <a href="#core-features" className="hover:text-emerald-400 transition">
              Features
            </a>
            <a href="#dental-features" className="hover:text-emerald-400 transition">
              Dental Suite
            </a>
            <a href="#comparison" className="hover:text-emerald-400 transition">
              Why Zyntax
            </a>
            <a href="#pricing" className="hover:text-emerald-400 transition">
              Pricing
            </a>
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

      {/* Hero Section (Inspired by Viva Automation Card + Dark Futuristic Zyntax Theme) */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0d141c] border border-emerald-500/30 text-xs font-medium text-emerald-400 shadow-sm">
              <Clock className="w-3.5 h-3.5" />
              <span>AI Dental Receptionist &amp; Revenue Recovery • Sub-800ms</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-white leading-[1.08]">
              Stop Losing Dental Revenue to{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Missed Calls &amp; Unbooked Plans.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-400 leading-relaxed">
              Zyntax AI answers incoming patient calls 24/7, books appointments directly to your
              calendar, recovers unaccepted treatment plans, and reactivates inactive recall
              patients across voice, SMS, and web chat.
            </p>

            {/* Viva-Inspired Multi-Channel Automation Preview Card */}
            <div className="bg-[#0b1118]/95 border border-slate-800/90 rounded-2xl p-4 sm:p-5 shadow-xl">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
                <div className="flex items-center space-x-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <div>
                    <div className="text-xs font-bold text-white">New Patient Automation</div>
                    <div className="text-[11px] text-emerald-400">
                      Handled across 4 channels • Example workflow
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Live Workflow
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070b10] border border-slate-800/70">
                  <div className="flex items-center space-x-2.5">
                    <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="font-semibold text-white">Voice Call</span>
                      <span className="text-slate-400 ml-2">Appointment booked: Thu 10:00 AM</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500">0.7s</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070b10] border border-slate-800/70">
                  <div className="flex items-center space-x-2.5">
                    <MessageSquare className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div>
                      <span className="font-semibold text-white">SMS / Text</span>
                      <span className="text-slate-400 ml-2">
                        Calendar invite &amp; clinic directions sent
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500">Auto</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#070b10] border border-slate-800/70">
                  <div className="flex items-center space-x-2.5">
                    <Globe className="w-4 h-4 text-purple-400 shrink-0" />
                    <div>
                      <span className="font-semibold text-white">Treatment Follow-Up</span>
                      <span className="text-slate-400 ml-2">
                        Pending crown estimate consultation scheduled
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold">Booked</span>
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
                <span>Automate Your Dental Front Desk</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#dental-features"
                className="px-6 py-4 rounded-xl bg-[#0b1118] border border-slate-800 hover:border-emerald-500/40 text-slate-200 font-semibold text-sm transition"
              >
                Explore All 9 Dental Features
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Sample & Live Phone Call Card */}
          <div className="lg:col-span-6">
            <div className="bg-[#0b1118]/95 backdrop-blur-xl border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-[0_20px_70px_rgba(0,0,0,0.65)]">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Experience Zyntax AI in Action
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Preview a sample transcript or trigger a live test call to your phone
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
                          4:30 PM emergency chair. I&apos;m also alerting our on-call coordinator
                          and texting you directions now.&rdquo;
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-emerald-400">
                          AI: &ldquo;Hi Sarah, following up from Oakridge Dental regarding your
                          implant consultation estimate with Dr. Miller.&rdquo;
                        </p>
                        <p className="text-slate-400">
                          Patient: &ldquo;I had a question about payment options before
                          booking.&rdquo;
                        </p>
                        <p className="text-emerald-400">
                          AI: &ldquo;We offer flexible monthly payment plans. Would you like me to
                          hold Thursday at 11:00 AM to review your plan with Dr. Miller?&rdquo;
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
                  <div className="text-[10px] text-slate-400">Urgent slot &amp; escalation</div>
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

              {/* Receptionist Tone Toggle */}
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

      {/* SECTION 1: Powerful AI Features Built to Recover Revenue (8 Core Pillars) */}
      <section
        id="core-features"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            CORE REVENUE ENGINE
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            Powerful AI Features Built to Recover Revenue
          </h2>
          <p className="text-slate-400 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            Zyntax AI does more than answer calls. It captures opportunities, qualifies leads,
            books appointments, and helps businesses recover revenue that would otherwise be lost.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {coreRevenueFeatures.map((feat) => (
            <div
              key={feat.num}
              className="bg-[#0b1118] border border-slate-800/80 hover:border-emerald-500/40 rounded-2xl p-6 transition flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-mono font-bold text-emerald-400 mb-3">
                  {feat.num}
                </div>
                <h3 className="text-base font-bold text-white mb-2">{feat.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href="#dental-features"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[#0b1118] border border-emerald-500/35 hover:bg-emerald-500/10 text-emerald-400 font-bold text-xs sm:text-sm transition"
          >
            <span>Explore All Features</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* SECTION 2: Dental AI – Complete Features (9 Detailed Dental Modules) */}
      <section
        id="dental-features"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-14">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            DENTAL AI – COMPLETE FEATURES
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            AI Receptionist Built for Dental Practices
          </h2>
          <p className="text-slate-400 mt-3 max-w-2xl mx-auto text-sm sm:text-base">
            Turn missed patient calls into booked appointments. Zyntax AI helps dental practices
            manage incoming calls, recover unaccepted treatment plans, and reconnect with inactive
            patients.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dentalCompleteFeatures.map((item) => (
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

      {/* Competitive Comparison Table */}
      <section
        id="comparison"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-slate-800/60"
      >
        <div className="text-center mb-12">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            BUILT FOR AGILE DENTAL PRACTICES
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-4">
            Why Practices Choose Zyntax AI Over Legacy Platforms
          </h2>
          <p className="text-slate-400 mt-2 max-w-2xl mx-auto text-xs sm:text-sm">
            Skip multi-week onboarding, $500+ setup fees, and 12-month lock-in contracts.
          </p>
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
                    Legacy Answering &amp; Enterprise Tools
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs sm:text-sm">
                <tr>
                  <td className="py-4 px-6 font-semibold text-white">No-Show &amp; Deposit Control</td>
                  <td className="py-4 px-6 text-emerald-300 bg-emerald-500/5 font-medium">
                    Optional $25–$50 Stripe deposit links per visit type + automated no-show recovery
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Books slots with no deposit protection, leaving high-value chairs exposed
                  </td>
                </tr>

                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Contracts &amp; Pricing</td>
                  <td className="py-4 px-6 text-emerald-300 bg-emerald-500/5 font-medium">
                    Month-to-month ($349/mo), 7-day free pilot, zero spam or per-minute meters
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    12–24 month lock-in contracts, opaque quotes &amp; $500–$1,000+ setup fees
                  </td>
                </tr>

                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Speed-to-Live</td>
                  <td className="py-4 px-6 text-emerald-300 bg-emerald-500/5 font-medium">
                    Same-day setup (~1 hour) with Google Calendar, Outlook, Cal.com &amp; forwarding
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    2–4 weeks of number porting and rigid onboarding queues
                  </td>
                </tr>

                <tr>
                  <td className="py-4 px-6 font-semibold text-white">Treatment Plan Recovery</td>
                  <td className="py-4 px-6 text-emerald-300 bg-emerald-500/5 font-medium">
                    Automated personalized follow-ups for unaccepted crowns, implants &amp; Invisalign
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    Manual front-desk call lists that rarely get worked
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Transparent Revenue Estimator */}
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
                <strong>Model assumptions:</strong> ~40% booking rate on missed inbound calls (
                {monthlyMissedCalls}/mo) and ~4% booking rate on inactive recall outreach. Actual
                results vary by practice specialty and call volume.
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

      {/* Predictable Monthly Tiered Pricing */}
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
            Only scheduled calendar appointments count toward your monthly cap—spam and general
            questions are always free.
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
                  <span>24/7 AI Dental Receptionist + Emergency Call Triage</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Google Calendar &amp; Cal.com Sync + Post-Visit Google Reviews</span>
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
                Full treatment plan recovery, recall campaigns &amp; no-show protection.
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
                  <span>Unaccepted Treatment Plan &amp; No-Show Recovery Workflows</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Automated 6-Month Patient Recall + Optional Stripe Deposits</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>High-Value Treatment Prioritization (Implants / Invisalign)</span>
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
                  <span>Multi-Location Call Routing &amp; Consolidated Revenue Dashboard</span>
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
            <span className="text-slate-500">• AI Front-Desk Automation for US Dental Practices</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 font-medium">
            <Link href="/real-estate" className="hover:text-emerald-400 transition">
              Real Estate Edition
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
                placeholder="Ask about recall, treatment plans..."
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

      {/* Direct 7-Day Free Pilot & Message Modal */}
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
              Send us your practice details directly—we will configure your dental AI line and
              reply via email.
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
                  Message / Clinic Setup *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="3-chair dental clinic using Google Calendar, interested in missed call & recall recovery..."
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
                    you agree to comply with applicable US telecommunications (TCPA) and patient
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
                    Zyntax AI protects practice and patient data with TLS 1.3 encryption in transit
                    and AES-256 encryption at rest. We do not sell or share patient data with third
                    parties.
                  </p>
                  <p>
                    For compliance or data deletion inquiries, contact{" "}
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

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Phone,
  Calendar,
  ShieldCheck,
  ArrowRight,
  CheckCircle,
  Zap,
  Globe,
  Sparkles,
  Upload,
  Play,
  Square,
  TrendingUp,
  Users,
  Clock,
  CreditCard,
  MessageSquare,
  ChevronDown,
  X,
  FileSpreadsheet,
  PhoneCall,
  Lock,
} from "lucide-react";

export default function ZyntaxAILanding() {
  // Currency & Niche State
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [activeNiche, setActiveNiche] = useState<"dental" | "realestate">("dental");

  // Live Call Simulator State
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0);

  // Dead-Lead CSV Resurrection Preview State
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const [leadCount, setLeadCount] = useState<number>(0);
  const [campaignStatus, setCampaignStatus] = useState<"idle" | "ready" | "running">("idle");

  // Interactive ROI Calculator State
  const [missedCallsPerWeek, setMissedCallsPerWeek] = useState<number>(25);
  const [avgClientValue, setAvgClientValue] = useState<number>(450);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Quick Demo / Contact Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    phone: "",
    niche: "Dental Clinic",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success?: boolean; text?: string } | null>(null);

  // Simulation Steps Data
  const simulationSteps =
    activeNiche === "dental"
      ? [
          {
            time: "0:02s",
            title: "Inbound Call Answered Instantly",
            detail: "Caller: +1 (555) 382-9100 — Zero hold time, natural voice greeting.",
            type: "info",
          },
          {
            time: "0:09s",
            title: "Urgent Toothache & Root Canal Triage",
            detail: "Intent detected: High-value emergency patient looking for same-day slot.",
            type: "info",
          },
          {
            time: "0:18s",
            title: "Calendar Slot Locked + SMS Deposit Sent",
            detail: "Booked Tomorrow @ 10:00 AM. Dispatched secure deposit payment link via SMS.",
            type: "info",
          },
          {
            time: "0:26s",
            title:
              currency === "USD"
                ? "$50 Refundable Deposit Collected — Slot Confirmed!"
                : "₹1,500 Refundable Deposit Collected — Slot Confirmed!",
            detail: "Payment verified via webhook. Calendar invite & clinic map pin sent.",
            type: "success",
          },
        ]
      : [
          {
            time: "0:02s",
            title: "Inbound Property Inquiry Answered",
            detail: "Caller: +1 (555) 749-2011 — Answered on first ring.",
            type: "info",
          },
          {
            time: "0:11s",
            title: "Buyer Qualification & Budget Check",
            detail:
              currency === "USD"
                ? "Pre-approved buyer, $650k budget, wants 3BHK site visit this weekend."
                : "Pre-qualified buyer, ₹1.8 Cr budget, wants 3BHK site visit this weekend.",
            type: "info",
          },
          {
            time: "0:20s",
            title: "Site Visit Scheduled + Brochure Dispatched",
            detail: "Locked Saturday @ 4:00 PM with Senior Closer. Floor plan sent on WhatsApp/SMS.",
            type: "info",
          },
          {
            time: "0:29s",
            title:
              currency === "USD"
                ? "$100 Priority Visit Deposit Paid — High-Intent Lead Locked!"
                : "₹2,500 Priority Visit Deposit Paid — High-Intent Lead Locked!",
            detail: "CRM updated automatically. Reminder queued 2 hours prior to visit.",
            type: "success",
          },
        ];

  // Auto-advance simulator when running
  useEffect(() => {
    if (!isSimulating) return;
    const timer = setInterval(() => {
      setSimStep((prev) => {
        if (prev >= simulationSteps.length - 1) {
          setIsSimulating(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(timer);
  }, [isSimulating, simulationSteps.length]);

  const handleStartSimulation = () => {
    setSimStep(0);
    setIsSimulating(true);
  };

  // CSV Upload Handler for Dead-Lead Resurrection
  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
      const count = lines.length > 1 ? lines.length - 1 : lines.length;
      setLeadCount(count > 0 ? count : 120);
      setCampaignStatus("ready");
    };
    reader.readAsText(file);
  };

  // ROI Calculations
  const monthlyMissedCalls = missedCallsPerWeek * 4;
  const recoveredAppointments = Math.round(monthlyMissedCalls * 0.35);
  const effectiveValue = currency === "USD" ? avgClientValue : avgClientValue * 40;
  const monthlyRecoveredRevenue = recoveredAppointments * effectiveValue;

  // Contact / Pilot Request Submission
  const handleContactSubmit = async (e: React.FormEvent) => {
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
          text: data.message || "Pilot request received! Our team will reach out shortly.",
        });
        setFormState({ name: "", email: "", phone: "", niche: "Dental Clinic", message: "" });
      } else {
        setSubmitResult({
          success: false,
          text: data.error || "Something went wrong. Please try again.",
        });
      }
    } catch {
      setSubmitResult({
        success: false,
        text: "Network error. Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      q: "How does In-Call Deposit Collection reduce no-shows?",
      a: "While the prospect is still on the phone with Zyntax AI, the system sends an instant SMS payment link (Razorpay/Stripe). Once the refundable deposit is paid, the calendar slot locks automatically—cutting no-shows by over 80%.",
    },
    {
      q: "How does the 10% Dead-Lead Resurrection model work?",
      a: "Upload your past 6–12 months of unclosed leads via CSV. Zyntax AI runs compliant outbound reactivation campaigns with tailored offers and books them directly into your calendar. You only pay a 10% revenue share on closed deals.",
    },
    {
      q: "Does it integrate with our existing calendar and CRM?",
      a: "Yes. Zyntax AI syncs natively with Google Calendar, Outlook, GoHighLevel, HubSpot, and major dental/real-estate CRMs via webhooks.",
    },
    {
      q: "Is patient and client data secure?",
      a: "All voice streams, transcripts, and payment webhooks are end-to-end encrypted and built to meet HIPAA, GDPR, and SOC2 compliance standards.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">
      {/* Sticky Navigation Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/85 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles className="w-5 h-5 text-black" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Zyntax AI</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-semibold">
              v2.0 Live
            </span>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <a href="#live-feed" className="hover:text-cyan-400 transition">
              Live Closer
            </a>
            <a href="#resurrection" className="hover:text-cyan-400 transition">
              Dead-Lead Engine
            </a>
            <a href="#roi" className="hover:text-cyan-400 transition">
              ROI Calculator
            </a>
            <a href="#pricing" className="hover:text-cyan-400 transition">
              Pricing
            </a>
          </nav>

          <div className="flex items-center space-x-3">
            {/* Global Currency Switcher */}
            <button
              onClick={() => setCurrency(currency === "USD" ? "INR" : "USD")}
              aria-label="Toggle Currency"
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500/60 text-xs font-semibold text-slate-200 transition"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>{currency === "USD" ? "$ USD" : "₹ INR"}</span>
            </button>

            <button
              onClick={() => setModalOpen(true)}
              className="hidden sm:inline-flex px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-white font-medium text-sm transition"
            >
              Book Pilot
            </button>

            <Link
              href="/login"
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm transition shadow-lg shadow-cyan-500/20"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section: Revenue Closer Positioning */}
      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/25 via-slate-950/0 to-slate-950/0 pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-cyan-500/30 text-xs font-semibold text-cyan-400 mb-6">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>Autonomous AI Revenue Closer • Dental & Real Estate</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.1]">
            Turn Every Missed Call & Dead Lead Into{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500">
              Paid Appointments
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            Not a passive receptionist—an autonomous closer. Zyntax AI answers inbound calls in 0.8s,
            qualifies high-intent buyers and patients, collects in-call booking deposits, and
            resurrects dead CRM leads on autopilot.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => setModalOpen(true)}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-bold text-base hover:opacity-95 transition shadow-xl shadow-cyan-500/25 flex items-center justify-center space-x-2"
            >
              <span>Start 7-Day Free Revenue Pilot</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <a
              href="#live-feed"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800/80 text-white font-semibold text-base transition flex items-center justify-center space-x-2"
            >
              <PhoneCall className="w-5 h-5 text-cyan-400" />
              <span>Test Live Closer Feed</span>
            </a>
          </div>

          {/* Global Enterprise Compliance & Trust Bar */}
          <div className="mt-14 pt-8 border-t border-slate-900 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto text-xs font-semibold text-slate-400">
            <div className="flex items-center justify-center space-x-2 bg-slate-900/50 py-2.5 px-3 rounded-xl border border-slate-800/80">
              <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>HIPAA Ready</span>
            </div>
            <div className="flex items-center justify-center space-x-2 bg-slate-900/50 py-2.5 px-3 rounded-xl border border-slate-800/80">
              <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>GDPR Compliant</span>
            </div>
            <div className="flex items-center justify-center space-x-2 bg-slate-900/50 py-2.5 px-3 rounded-xl border border-slate-800/80">
              <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>SOC2 Encrypted</span>
            </div>
            <div className="flex items-center justify-center space-x-2 bg-slate-900/50 py-2.5 px-3 rounded-xl border border-slate-800/80">
              <CreditCard className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Stripe & Razorpay Native</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Action Feed & Interactive Closer Simulator */}
      <section id="live-feed" className="py-20 bg-slate-900/40 border-y border-slate-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                Real-Time Execution
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
                Live In-Call Deposit Action Feed
              </h2>
              <p className="text-slate-400 mt-2">
                Watch how Zyntax AI turns an inbound call into a paid, locked calendar booking.
              </p>
            </div>

            {/* Industry Switcher */}
            <div className="inline-flex p-1 rounded-xl bg-slate-950 border border-slate-800 self-start">
              <button
                onClick={() => {
                  setActiveNiche("dental");
                  setSimStep(0);
                  setIsSimulating(false);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  activeNiche === "dental"
                    ? "bg-cyan-500 text-black"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Dental Clinic
              </button>
              <button
                onClick={() => {
                  setActiveNiche("realestate");
                  setSimStep(0);
                  setIsSimulating(false);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                  activeNiche === "realestate"
                    ? "bg-cyan-500 text-black"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Real Estate
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                  {isSimulating ? "Simulating Live Call..." : "Telemetry Ready"}
                </span>
              </div>

              <button
                onClick={isSimulating ? () => setIsSimulating(false) : handleStartSimulation}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/30 text-xs font-bold transition"
              >
                {isSimulating ? (
                  <>
                    <Square className="w-3.5 h-3.5" />
                    <span>Stop Simulation</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Replay Live Call Flow</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-4">
              {simulationSteps.map((step, index) => {
                const isVisible = !isSimulating || index <= simStep;
                return (
                  <div
                    key={index}
                    className={`transition-all duration-500 p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      !isVisible
                        ? "opacity-25 scale-[0.99] bg-slate-950/30 border-slate-800/40"
                        : step.type === "success"
                        ? "bg-emerald-950/25 border-emerald-500/40"
                        : "bg-slate-950/80 border-slate-800"
                    }`}
                  >
                    <div className="flex items-start space-x-3.5">
                      <span
                        className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                          step.type === "success"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-cyan-500/15 text-cyan-400"
                        }`}
                      >
                        {step.time}
                      </span>
                      <div>
                        <h4
                          className={`font-bold text-sm sm:text-base ${
                            step.type === "success" ? "text-emerald-300" : "text-white"
                          }`}
                        >
                          {step.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{step.detail}</p>
                      </div>
                    </div>

                    {step.type === "success" && (
                      <span className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full self-start sm:self-center shrink-0">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Paid & Locked</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Direct Revenue Pillar 2: Dead-Lead Resurrection Engine */}
      <section id="resurrection" className="py-24 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-bold mb-4">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Zero-Risk 10% Rev-Share Option Available</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold text-white leading-tight mb-5">
              Autonomous Dead-Lead Cash Machine
            </h2>
            <p className="text-slate-400 text-base sm:text-lg leading-relaxed mb-6">
              Every clinic and brokerage sits on 500+ old leads that never booked. Upload your CSV
              list—Zyntax AI calls them with tailored reactivation offers, handles objections, and
              turns cold contacts into booked revenue.
            </p>

            <ul className="space-y-3 text-sm text-slate-300 mb-8">
              <li className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Automated outbound dialing with natural local caller ID</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Instant cancellation backfill from your priority waitlist</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Pay 0 upfront on Rev-Share Pilot—only 10% on closed revenue</span>
              </li>
            </ul>
          </div>

          {/* Interactive CSV Uploader Widget */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2.5">
                <FileSpreadsheet className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-white text-lg">Dead-Lead CSV Launcher</h3>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 font-mono">
                CSV / XLSX
              </span>
            </div>

            <label className="border-2 border-dashed border-slate-700 hover:border-cyan-500/60 rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition bg-slate-950/60">
              <Upload className="w-8 h-8 text-cyan-400 mb-3" />
              <span className="text-sm font-semibold text-white">
                {csvFileName ? csvFileName : "Drop your dead-leads.csv file here"}
              </span>
              <span className="text-xs text-slate-500 mt-1">
                Columns: Name, Phone, Last Inquiry Date
              </span>
              <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
            </label>

            {campaignStatus !== "idle" && (
              <div className="mt-6 p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Detected Contacts:</span>
                  <span className="font-bold text-white">{leadCount} Leads Ready</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Est. Reactivation (12%):</span>
                  <span className="font-bold text-emerald-400">
                    ~{Math.max(1, Math.round(leadCount * 0.12))} Booked Appointments
                  </span>
                </div>

                {campaignStatus === "ready" ? (
                  <button
                    onClick={() => setCampaignStatus("running")}
                    className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm transition"
                  >
                    Launch AI Reactivation Queue
                  </button>
                ) : (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold text-center">
                    ✓ Queue staged! Connect your Twilio number in Dashboard to start dialing.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive ROI Calculator */}
      <section id="roi" className="py-20 bg-slate-900/40 border-y border-slate-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Calculate Your Leaked Monthly Revenue
            </h2>
            <p className="text-slate-400 mt-2">
              See how much revenue Zyntax AI recovers from unanswered calls alone.
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span className="text-slate-300">Missed Calls Per Week</span>
                  <span className="text-cyan-400">{missedCallsPerWeek} calls</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={150}
                  value={missedCallsPerWeek}
                  onChange={(e) => setMissedCallsPerWeek(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span className="text-slate-300">Avg. Customer / Patient Value</span>
                  <span className="text-cyan-400">
                    {currency === "USD"
                      ? `$${avgClientValue}`
                      : `₹${(avgClientValue * 40).toLocaleString("en-IN")}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={2500}
                  step={50}
                  value={avgClientValue}
                  onChange={(e) => setAvgClientValue(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-slate-950 border border-cyan-500/30 rounded-2xl p-6 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Estimated Monthly Recovered Revenue
              </span>
              <div className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 my-3">
                {currency === "USD"
                  ? `$${monthlyRecoveredRevenue.toLocaleString("en-US")}`
                  : `₹${monthlyRecoveredRevenue.toLocaleString("en-IN")}`}
              </div>
              <p className="text-xs text-slate-400 mb-5">
                Based on {recoveredAppointments} new booked appointments/mo at a conservative 35%
                conversion rate.
              </p>
              <button
                onClick={() => setModalOpen(true)}
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm transition"
              >
                Claim This Revenue With Free Pilot
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Tiers with Dynamic Currency Switch */}
      <section id="pricing" className="py-24 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-4">
            Transparent ROI-First Pricing
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Start with a 7-day free pilot or choose a flat monthly plan with zero hidden fees.
          </p>

          <div className="mt-6 inline-flex items-center space-x-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setCurrency("USD")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                currency === "USD" ? "bg-cyan-500 text-black" : "text-slate-400 hover:text-white"
              }`}
            >
              USD ($) Global
            </button>
            <button
              onClick={() => setCurrency("INR")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                currency === "INR" ? "bg-cyan-500 text-black" : "text-slate-400 hover:text-white"
              }`}
            >
              INR (₹) India
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Starter / Solo Plan */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-cyan-500/40 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Solo Closer</h3>
              <p className="text-sm text-slate-400 mb-6">
                For independent clinics and solo realtors.
              </p>
              <div className="text-4xl font-extrabold text-white mb-6">
                {currency === "USD" ? "$99" : "₹7,999"}
                <span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>1,000 Autonomous Voice Minutes</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>24/7 Inbound Call Answering & Routing</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Instant Missed-Call SMS Follow-up</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Google & Outlook Calendar Sync</span>
                </li>
              </ul>
            </div>
            <Link
              href="/billing"
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center text-sm transition"
            >
              Start Solo Plan
            </Link>
          </div>

          {/* Growth Closer Plan (Featured) */}
          <div className="bg-gradient-to-b from-cyan-950/40 to-slate-900 border-2 border-cyan-500 rounded-3xl p-8 flex flex-col justify-between relative shadow-2xl shadow-cyan-500/10">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 bg-cyan-500 text-black text-xs font-extrabold rounded-full tracking-wide">
              MOST POPULAR
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Growth Revenue Engine</h3>
              <p className="text-sm text-slate-400 mb-6">
                Full deposit collection & dead-lead reactivation.
              </p>
              <div className="text-4xl font-extrabold text-white mb-6">
                {currency === "USD" ? "$249" : "₹19,999"}
                <span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>5,000 Autonomous Voice Minutes</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>In-Call SMS Deposit Links (Razorpay/Stripe)</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Dead-Lead CSV Outbound Resurrection</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Automated Cancellation Waitlist Backfill</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Priority WhatsApp & Slack Support</span>
                </li>
              </ul>
            </div>
            <Link
              href="/billing"
              className="w-full py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-center text-sm transition shadow-lg shadow-cyan-500/20"
            >
              Launch Growth Pilot
            </Link>
          </div>

          {/* Enterprise / Rev-Share Plan */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-cyan-500/40 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Enterprise & Rev-Share</h3>
              <p className="text-sm text-slate-400 mb-6">
                Multi-location chains & high-volume brokerages.
              </p>
              <div className="text-4xl font-extrabold text-white mb-6">
                {currency === "USD" ? "$599" : "₹49,999"}
                <span className="text-sm font-normal text-slate-400"> /mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Unlimited Concurrent Voice Lines</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Custom Top-Closer Voice Cloning</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Custom CRM & ERP Webhook Integration</span>
                </li>
                <li className="flex items-center space-x-2.5">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Dedicated Forward-Deployed Engineer</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center text-sm transition"
            >
              Request Custom Setup
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 border-t border-slate-900">
        <h2 className="text-3xl font-bold text-white text-center mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between font-semibold text-white text-sm sm:text-base"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-cyan-400 transition-transform ${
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
      <footer className="border-t border-slate-900 py-12 px-4 text-center text-sm text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-slate-300">Zyntax AI</span>
            <span>— Autonomous Voice Revenue Infrastructure</span>
          </div>
          <p>© {new Date().getFullYear()} Zyntax AI. All rights reserved.</p>
        </div>
      </footer>

      {/* Quick Pilot / Lead Capture Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl">
            <button
              onClick={() => {
                setModalOpen(false);
                setSubmitResult(null);
              }}
              aria-label="Close modal"
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-bold text-white mb-1">Deploy Your 7-Day Free Pilot</h3>
            <p className="text-xs text-slate-400 mb-6">
              Test Zyntax AI on your live missed calls or dead leads with zero upfront commitment.
            </p>

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Dr. Aarav Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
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
                    placeholder="clinic@domain.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Business Niche
                </label>
                <select
                  value={formState.niche}
                  onChange={(e) => setFormState({ ...formState, niche: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
                >
                  <option value="Dental Clinic">Dental Clinic / Healthcare</option>
                  <option value="Real Estate">Real Estate Agency / Developer</option>
                  <option value="Other Service Business">Other High-Ticket Service</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Goal (Inbound Calls or Dead-Lead CSV) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="We miss ~20 calls/week and have 600 old leads we want to reactivate..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:border-cyan-500 focus:outline-none"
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
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-black font-bold text-sm transition"
              >
                {submitting ? "Activating Pilot Request..." : "Request Free Pilot Access"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

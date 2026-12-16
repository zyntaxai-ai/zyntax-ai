"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Phone,
  CheckCircle,
  ArrowLeft,
  ChevronDown,
  CreditCard,
} from "lucide-react";

export default function RealEstateCompletePage() {
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "calling" | "sent" | "error">("idle");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const triggerRealEstateCall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !consent) return;
    setStatus("calling");
    try {
      const formatted = phone.trim().startsWith("+") ? phone.trim() : `+1${phone.trim()}`;
      const res = await fetch("/api/demo-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: formatted,
          scenario: "realestate",
          style: "English (US)",
        }),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  const reFeatures = [
    {
      title: "60-Second Speed-to-Lead",
      desc: "Captures website, Zillow, Realtor.com, and Meta listing inquiries and triggers immediate callback and SMS workflows.",
    },
    {
      title: "Approved Property Knowledge",
      desc: "Answers buyer questions strictly from approved unit pricing, availability, floor plans, location, and verified registration info.",
    },
    {
      title: "Smart Buyer & Renter Qualification",
      desc: "Collects buy/rent intent, budget range, preferred neighborhood, timeline, and financing/pre-approval status.",
    },
    {
      title: "Hot, Warm & Cold Lead Scoring",
      desc: "Tags visit-ready buyers as Hot and immediately alerts the assigned listing or buyer agent.",
    },
    {
      title: "Automated Site Visit Booking",
      desc: "Checks agent calendar availability, books property tours, and sends automated reminders and rescheduling links.",
    },
    {
      title: "CRM & Portal Routing",
      desc: "Connects via webhooks and CRM sync (Follow Up Boss & kvCORE integration roadmap) with location and budget-based agent routing.",
    },
  ];

  const reFaqs = [
    {
      q: "How does Zyntax AI capture leads from Zillow, Realtor.com, or Meta Ads?",
      a: "Incoming portal email parsers and webhook triggers notify Zyntax AI within seconds, initiating an automated qualification call and SMS property summary.",
    },
    {
      q: "Which real estate CRMs do you integrate with?",
      a: "Google Calendar, Outlook, Cal.com, and webhook/CSV sync are live today. Direct connectors for Follow Up Boss and kvCORE are part of our real estate CRM expansion.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans">
      <header className="border-b border-slate-800/80 bg-[#05080c]/90 sticky top-0 z-30 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-black" />
            </div>
            <span className="text-lg font-extrabold text-white">Zyntax AI • Real Estate</span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Dental Edition</span>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              REAL ESTATE LEAD CONVERSION &amp; SHOWING BOOKER
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight">
              Never Lose a <span className="text-emerald-400">Property Lead Again.</span>
            </h1>
            <p className="text-base text-slate-400 leading-relaxed">
              Respond to property inquiries in under 60 seconds, qualify serious buyers by budget
              and timeline, score Hot/Warm/Cold leads, and book site visits onto agent calendars.
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#0b1118] border border-slate-800 rounded-3xl p-6 sm:p-8">
            <h2 className="text-lg font-bold text-white mb-2">Test Real Estate AI Call</h2>
            <p className="text-xs text-slate-400 mb-5">
              Hear how Zyntax AI qualifies a buyer inquiry and books a property tour.
            </p>
            <form onSubmit={triggerRealEstateCall} className="space-y-4">
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 415 555 0199"
                className="w-full px-4 py-3 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              <label className="flex items-start space-x-2 text-[11px] text-slate-400">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 accent-emerald-500"
                />
                <span>I consent to receive an automated demo call from Zyntax AI.</span>
              </label>
              <button
                type="submit"
                disabled={status === "calling"}
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition flex items-center justify-center space-x-2"
              >
                <Phone className="w-4 h-4" />
                <span>{status === "calling" ? "Dialing..." : "Call My Phone"}</span>
              </button>
              {status === "sent" && (
                <p className="text-xs text-emerald-400 text-center font-semibold">
                  ✓ Real Estate AI is calling {phone} now!
                </p>
              )}
              {status === "error" && (
                <p className="text-xs text-rose-400 text-center font-semibold">
                  Unable to place call. Verify number in Twilio.
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Features Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-slate-800/70 pt-16">
          {reFeatures.map((f) => (
            <div key={f.title} className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </section>

        {/* Real Estate Pricing */}
        <section className="border-t border-slate-800/70 pt-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-10">
            Real Estate Team Plans
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Solo Agent / Team</h3>
                <div className="text-4xl font-extrabold text-white my-4">
                  $349<span className="text-sm font-normal text-slate-400"> /mo</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300 mb-6">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Up to 150 booked showings/mo + 60s speed-to-lead</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Hot/Warm/Cold buyer scoring &amp; SMS brochure sharing</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/login?mode=signup&next=/billing"
                className="w-full py-3 rounded-xl bg-emerald-500 text-black font-bold text-xs text-center flex items-center justify-center space-x-2"
              >
                <CreditCard className="w-4 h-4" />
                <span>Get Started</span>
              </Link>
            </div>

            <div className="bg-[#0b1118] border border-emerald-500/50 rounded-3xl p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Brokerage Growth</h3>
                <div className="text-4xl font-extrabold text-white my-4">
                  $599<span className="text-sm font-normal text-slate-400"> /mo</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300 mb-6">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Up to 500 booked showings/mo + multi-agent routing</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Zillow/Realtor.com lead parser &amp; CRM webhook sync</span>
                  </li>
                </ul>
              </div>
              <Link
                href="/login?mode=signup&next=/billing"
                className="w-full py-3 rounded-xl bg-emerald-500 text-black font-bold text-xs text-center flex items-center justify-center space-x-2"
              >
                <CreditCard className="w-4 h-4" />
                <span>Get Started</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Real Estate FAQ */}
        <section className="max-w-3xl mx-auto border-t border-slate-800/70 pt-16 space-y-4">
          <h2 className="text-2xl font-bold text-white text-center mb-6">Real Estate FAQ</h2>
          {reFaqs.map((faq, idx) => (
            <div key={idx} className="bg-[#0b1118] border border-slate-800 rounded-2xl">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between font-semibold text-white text-sm"
              >
                <span>{faq.q}</span>
                <ChevronDown className="w-4 h-4 text-emerald-400" />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-4 text-xs text-slate-300 leading-relaxed">{faq.a}</div>
              )}
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

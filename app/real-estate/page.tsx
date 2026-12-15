"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, Phone, Calendar, ArrowRight, CheckCircle, ArrowLeft } from "lucide-react";

export default function RealEstateLandingPage() {
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "calling" | "sent" | "error">("idle");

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
          style: "Crisp & Direct",
        }),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans">
      <header className="border-b border-slate-800/80 bg-[#05080c]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-black" />
            </div>
            <span className="text-lg font-extrabold text-white">Zyntax AI • Real Estate</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dental Edition</span>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              REAL ESTATE LEAD QUALIFICATION &amp; SHOWING BOOKER
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight">
              Never Lose a{" "}
              <span className="text-emerald-400">Property Lead Again.</span>
            </h1>
            <p className="text-base text-slate-400 leading-relaxed">
              Zyntax AI responds to Zillow, Realtor.com, and Meta listing inquiries in seconds,
              qualifies buyer/seller timeline and pre-approval status, and books property showings
              directly onto your calendar.
            </p>

            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>24/7 inbound call handling &amp; instant web lead callbacks</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Buyer budget, timeline &amp; pre-approval qualification</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Direct Google Calendar / Cal.com showing scheduling</span>
              </li>
            </ul>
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
      </main>
    </div>
  );
}

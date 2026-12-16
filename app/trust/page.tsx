"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  PhoneForwarded,
  MessageSquareWarning,
  Database,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

export default function TrustAndCompliancePage() {
  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans">
      <header className="border-b border-slate-800/80 bg-[#05080c]/95 sticky top-0 z-30 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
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
            <span className="text-lg font-extrabold text-white">Zyntax AI • Trust &amp; Security</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dental Platform</span>
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="space-y-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
            SECURITY, HIPAA &amp; TELECOM COMPLIANCE
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
            Built for US Dental Privacy &amp; Front-Desk Reliability
          </h1>
          <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
            Dental practices trust us with patient inquiries and appointment scheduling. Below is
            our transparent architecture covering HIPAA Business Associate Agreements (BAA), PMS
            data sync, US A2P 10DLC messaging rules, and call fail-safes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: HIPAA & BAA */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-3">
            <div className="flex items-center space-x-2.5 text-emerald-400 font-bold text-base">
              <ShieldCheck className="w-5 h-5" />
              <span>HIPAA &amp; Business Associate Agreements (BAA)</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Before transmitting Protected Health Information (PHI) beyond basic callback contact
              details, Zyntax AI executes a written BAA with your practice and configures BAA-covered
              enterprise tiers across our underlying voice, database, and AI sub-processors.
            </p>
            <ul className="space-y-1.5 text-xs text-slate-400 pt-2">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>TLS 1.3 encryption in transit &amp; AES-256 encryption at rest</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Strict multi-tenant isolation via PostgreSQL Row Level Security</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Configurable call recording consent &amp; retention windows</span>
              </li>
            </ul>
          </div>

          {/* Card 2: PMS & Calendar Sync */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-3">
            <div className="flex items-center space-x-2.5 text-cyan-400 font-bold text-base">
              <Database className="w-5 h-5" />
              <span>PMS Data Flow &amp; Double-Booking Prevention</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              We prevent double-booking by checking real-time slot availability before confirming
              any chair time:
            </p>
            <ul className="space-y-1.5 text-xs text-slate-400 pt-2">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>
                  <strong>Live Today:</strong> Two-way Google Calendar, Outlook &amp; Cal.com sync +
                  CSV report import for recall &amp; unaccepted treatment lists
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>
                  <strong>Open Dental:</strong> Direct API integration supported for chair &amp;
                  patient schedule sync
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>
                  <strong>Dentrix &amp; Eaglesoft:</strong> Synced via approved PMS bridge connectors
                  (onboarding assistance included)
                </span>
              </li>
            </ul>
          </div>

          {/* Card 3: US A2P 10DLC & TCPA */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-3">
            <div className="flex items-center space-x-2.5 text-amber-400 font-bold text-base">
              <MessageSquareWarning className="w-5 h-5" />
              <span>US SMS Compliance (A2P 10DLC &amp; TCPA)</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Outbound recall and follow-up texts follow US carrier and TCPA requirements so clinic
              numbers stay protected from carrier filtering:
            </p>
            <ul className="space-y-1.5 text-xs text-slate-400 pt-2">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>A2P 10DLC brand &amp; campaign registration for clinic numbers</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Instant automatic opt-out on STOP / UNSUBSCRIBE replies</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Enforced quiet hours (no automated texts before 8 AM or after 8 PM local)</span>
              </li>
            </ul>
          </div>

          {/* Card 4: Reliability & Fallback */}
          <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-3">
            <div className="flex items-center space-x-2.5 text-purple-400 font-bold text-base">
              <PhoneForwarded className="w-5 h-5" />
              <span>Zero-Drop Reliability &amp; Staff Fallback</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Your practice never misses a patient call even if an AI service experiences latency:
            </p>
            <ul className="space-y-1.5 text-xs text-slate-400 pt-2">
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>Automatic failover to your front-desk line or backup voicemail</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>No AI medical diagnosis—urgent pain calls escalate per clinic rules</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>Full call transcript &amp; summary logged in your console</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="bg-[#0b1118] border border-emerald-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <Lock className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="text-xs text-slate-300">
              Need a sample BAA or security review for your dental practice? Reach our team at{" "}
              <span className="text-emerald-400 font-semibold">zyntaxai@gmail.com</span>.
            </div>
          </div>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition shrink-0"
          >
            Return to Homepage
          </Link>
        </div>
      </main>
    </div>
  );
}
